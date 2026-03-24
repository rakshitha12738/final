import fs from "fs";
import path from "path";
import { PatientProfile } from "../models/PatientProfile.js";
import { extractTextFromPDF } from "../services/pdfParser.js";
import { analyzeMedicalReport } from "../services/geminiService.js";

const UPLOAD_DIR = path.resolve("uploads/reports");

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Upload and process a medical report PDF
 * POST /api/medical-report/upload
 */
export const uploadMedicalReport = async (req, res) => {
  try {
    // Validate file upload
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const userId = "demo-user";
    const file = req.file;

    // Validate file type
    if (file.mimetype !== "application/pdf") {
      fs.unlinkSync(file.path);
      return res.status(400).json({ message: "Only PDF files are allowed" });
    }

    // Validate file size (10MB max)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_FILE_SIZE) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ message: "File size exceeds 10MB limit" });
    }

    console.log(`Processing medical report for user ${userId}: ${file.filename}`);

    // Step 1: Extract text from PDF
    const reportText = await extractTextFromPDF(file.path);

    if (!reportText || reportText.trim().length === 0) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ message: "PDF contains no extractable text" });
    }

    // Step 2: Analyze with Gemini
    const extractedData = await analyzeMedicalReport(reportText);

    // Step 3: Validate Gemini response
    if (!extractedData || typeof extractedData !== "object") {
      fs.unlinkSync(file.path);
      return res.status(500).json({ message: "Failed to parse Gemini response" });
    }

    // Step 4: Update user profile with extracted data
    const profile = await PatientProfile.findOne({ userId });

    if (!profile) {
      fs.unlinkSync(file.path);
      return res.status(404).json({ message: "Patient profile not found" });
    }

    // Build updated medical data
    const updatedMedicalData = {
      ...(profile.medicalData || {}),
      lastUpdated: new Date()
    };

    // Update individual fields if values exist
    if (extractedData.hemoglobin?.value) {
      updatedMedicalData.hemoglobin = {
        value: extractedData.hemoglobin.value,
        normalRange: extractedData.hemoglobin.normal_range || null,
        status: extractedData.hemoglobin.status || null
      };
    }

    if (extractedData.blood_pressure?.value) {
      updatedMedicalData.bloodPressure = {
        value: extractedData.blood_pressure.value,
        status: extractedData.blood_pressure.status || null
      };
    }

    if (extractedData.blood_sugar?.value) {
      updatedMedicalData.bloodSugar = {
        value: extractedData.blood_sugar.value,
        normalRange: extractedData.blood_sugar.normal_range || null,
        status: extractedData.blood_sugar.status || null
      };
    }

    if (extractedData.cholesterol?.value) {
      updatedMedicalData.cholesterol = {
        value: extractedData.cholesterol.value,
        normalRange: extractedData.cholesterol.normal_range || null,
        status: extractedData.cholesterol.status || null
      };
    }

    if (extractedData.key_findings && Array.isArray(extractedData.key_findings)) {
      updatedMedicalData.keyFindings = extractedData.key_findings.filter(
        (finding) => finding && typeof finding === "string"
      );
    }

    if (extractedData.summary) {
      updatedMedicalData.lastReportSummary = extractedData.summary;
    }

    // Add to report history
    const reportRecord = {
      fileName: file.originalname,
      uploadedAt: new Date(),
      summary: extractedData.summary || null,
      extractedData
    };

    if (!profile.reports) {
      profile.reports = [];
    }
    profile.reports.push(reportRecord);

    // Keep only last 10 reports
    if (profile.reports.length > 10) {
      profile.reports = profile.reports.slice(-10);
    }

    // Update profile
    profile.medicalData = updatedMedicalData;
    await profile.save();

    // Step 5: Return response
    res.status(200).json({
      success: true,
      message: "Medical report processed successfully",
      extractedData,
      profile: profile.toJSON()
    });
  } catch (error) {
    console.error("Medical report upload error:", error);

    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      message: error.message || "Failed to process medical report"
    });
  }
};

/**
 * Get medical data for the current user
 * GET /api/medical-report/data
 */
export const getMedicalData = async (req, res) => {
  try {
    const userId = req.user.id;
    const profile = await PatientProfile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({ message: "Patient profile not found" });
    }

    res.json({
      success: true,
      medicalData: profile.medicalData || null,
      reports: profile.reports || []
    });
  } catch (error) {
    console.error("Get medical data error:", error);
    res.status(500).json({ message: "Failed to retrieve medical data" });
  }
};

/**
 * Delete a specific report from history
 * DELETE /api/medical-report/:reportIndex
 */
export const deleteReport = async (req, res) => {
  try {
    const userId = "demo-user";
    const { reportIndex } = req.params;

    let profile = await PatientProfile.findOne({ userId });

    if (!profile) {
    profile = new PatientProfile({
        userId,
        medicalData: {},
        reports: []
    });
    }

    if (!profile.reports || reportIndex >= profile.reports.length || reportIndex < 0) {
      return res.status(400).json({ message: "Invalid report index" });
    }

    profile.reports.splice(reportIndex, 1);
    await profile.save();

    res.json({
      success: true,
      message: "Report deleted successfully",
      reports: profile.reports
    });
  } catch (error) {
    console.error("Delete report error:", error);
    res.status(500).json({ message: "Failed to delete report" });
  }
};
