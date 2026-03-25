import fs from "fs";
import path from "path";
import { PatientProfile } from "../models/PatientProfile.js";

const UPLOAD_DIR = path.resolve("uploads/reports");

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Upload a medical report PDF
 * POST /api/reports/upload
 */
export const uploadMedicalReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: "User not authenticated" });
    }

    const userId = req.user.id;
    const file = req.file;

    // Validate file type
    if (file.mimetype !== "application/pdf") {
      fs.unlinkSync(file.path);
      return res.status(400).json({ success: false, message: "Only PDF files are allowed" });
    }

    // Validate file size (10MB max)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ success: false, message: "File size exceeds 10MB limit" });
    }

    // Get user profile
    const profile = await PatientProfile.findOne({ userId });

    if (!profile) {
      fs.unlinkSync(file.path);
      return res.status(404).json({ success: false, message: "Patient profile not found" });
    }

    // Check if user has reached 3 file limit
    if (profile.reports && profile.reports.length >= 3) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ 
        success: false, 
        message: "You have reached the maximum of 3 medical reports. Please delete an old report before uploading a new one." 
      });
    }

    // Generate unique file name
    const uniqueFileName = `${Date.now()}_${file.originalname}`;
    const finalPath = path.join(UPLOAD_DIR, uniqueFileName);

    // Move file to final location
    fs.renameSync(file.path, finalPath);

    // Create report record
    const reportRecord = {
      fileName: file.originalname,
      fileUrl: `/uploads/reports/${uniqueFileName}`,
      uploadedAt: new Date(),
      fileSize: file.size
    };

    // Initialize reports array if it doesn't exist
    if (!profile.reports) {
      profile.reports = [];
    }

    // Add new report
    profile.reports.push(reportRecord);

    // Save profile
    await profile.save();

    res.status(200).json({
      success: true,
      message: "Medical report uploaded successfully",
      report: reportRecord
    });
  } catch (error) {
    console.error("Medical report upload error:", error);

    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        console.error("Failed to delete file:", e);
      }
    }

    res.status(500).json({
      success: false,
      message: error.message || "Failed to upload medical report"
    });
  }
};

/**
 * Get all medical reports for the current user
 * GET /api/reports
 */
export const getMedicalReports = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: "User not authenticated" });
    }

    const userId = req.user.id;
    const profile = await PatientProfile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({ success: false, message: "Patient profile not found" });
    }

    res.status(200).json({
      success: true,
      reports: profile.reports || [],
      count: (profile.reports || []).length,
      maxReports: 3
    });
  } catch (error) {
    console.error("Get medical reports error:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message || "Failed to retrieve medical reports" 
    });
  }
};

/**
 * Delete a specific medical report
 * DELETE /api/reports/:reportIndex
 */
export const deleteMedicalReport = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: "User not authenticated" });
    }

    const userId = req.user.id;
    const { reportIndex } = req.params;

    // Validate reportIndex
    if (!reportIndex || isNaN(parseInt(reportIndex))) {
      return res.status(400).json({ success: false, message: "Invalid report index" });
    }

    const profile = await PatientProfile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({ success: false, message: "Patient profile not found" });
    }

    if (!profile.reports || reportIndex >= profile.reports.length || reportIndex < 0) {
      return res.status(400).json({ success: false, message: "Invalid report index" });
    }

    // Get the file path to delete from disk
    const reportToDelete = profile.reports[reportIndex];
    const fileNameToDelete = reportToDelete.fileUrl.split('/').pop();
    const filePath = path.join(UPLOAD_DIR, fileNameToDelete);

    // Delete file from disk if it exists
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        console.error("Failed to delete file from disk:", e);
        // Continue even if file deletion fails
      }
    }

    // Remove from database
    profile.reports.splice(reportIndex, 1);
    await profile.save();

    res.status(200).json({
      success: true,
      message: "Medical report deleted successfully",
      reports: profile.reports,
      count: profile.reports.length
    });
  } catch (error) {
    console.error("Delete medical report error:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message || "Failed to delete medical report" 
    });
  }
};
