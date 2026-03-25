import { useState } from "react";
import api from "../api/axios";

export const UploadMedicalReport = ({ onUploadSuccess, maxReports = 3 }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [summary, setSummary] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError("");
    setSuccess("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit.");
      return;
    }

    const formData = new FormData();
    formData.append("report", file);

    setUploading(true);
    try {
      const res = await api.post("/reports/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        setSuccess(`File "${file.name}" uploaded successfully!`);
        setFile(null);
        
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) fileInput.value = "";
        
        // Display dummy summary
        setSummary({
          patientName: "John Doe",
          age: 35,
          gender: "Male",
          bloodGroup: "O+",
          bloodPressure: "120/80 mmHg",
          hemoglobin: "14.5 g/dL",
          bloodSugar: "95 mg/dL",
          cholesterol: "180 mg/dL",
          keyFindings: [
            "Normal vital signs",
            "No acute pathology detected",
            "Follow-up recommended in 3 months"
          ],
          lastVisit: new Date().toLocaleDateString(),
          doctorName: "Dr. Emily Johnson"
        });
        
        // Notify parent component
        if (onUploadSuccess) {
          onUploadSuccess(res.data.report);
        }
      } else {
        setError(res.data.message || "Upload failed.");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Upload failed.";
      setError(errorMessage);
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-medical-report">
      <form onSubmit={handleUpload} className="upload-form">
        <div className="form-group">
          <label htmlFor="pdf-file">Select PDF Report:</label>
          <input
            id="pdf-file"
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            disabled={uploading}
            className="file-input"
          />
          {file && <p className="file-selected">{file.name}</p>}
        </div>
        
        <button type="submit" disabled={uploading || !file} className="upload-btn">
          {uploading ? "Uploading..." : "Upload Report"}
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      
      {summary && (
        <div className="report-summary-card">
          <h4>Medical Report Summary</h4>
          <div className="summary-content">
            <div className="summary-header">
              <div className="patient-info">
                <p><strong>Patient Name:</strong> {summary.patientName}</p>
                <p><strong>Age:</strong> {summary.age} years</p>
                <p><strong>Gender:</strong> {summary.gender}</p>
              </div>
              <div className="vital-info">
                <p><strong>Blood Group:</strong> {summary.bloodGroup}</p>
                <p><strong>Last Visit:</strong> {summary.lastVisit}</p>
                <p><strong>Doctor:</strong> {summary.doctorName}</p>
              </div>
            </div>
            
            <div className="vitals-section">
              <h5>Vital Signs & Test Results</h5>
              <ul className="vitals-list">
                <li><strong>Blood Pressure:</strong> {summary.bloodPressure}</li>
                <li><strong>Hemoglobin:</strong> {summary.hemoglobin}</li>
                <li><strong>Blood Sugar:</strong> {summary.bloodSugar}</li>
                <li><strong>Cholesterol:</strong> {summary.cholesterol}</li>
              </ul>
            </div>
            
            <div className="findings-section">
              <h5>Key Findings</h5>
              <ul className="findings-list">
                {summary.keyFindings.map((finding, idx) => (
                  <li key={idx}>✓ {finding}</li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            className="clear-summary-btn"
            onClick={() => setSummary(null)}
          >
            Clear Summary
          </button>
        </div>
      )}
      
      <p className="upload-info">
        Each report must be a PDF file under 10MB.
      </p>
    </div>
  );
};