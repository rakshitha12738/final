import { useState } from "react";
import api from "../api/axios";

export const UploadMedicalReport = ({ onSummary }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) {
      setError("Please select a PDF file.");
      return;
    }
    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB.");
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
        onSummary(res.data.summary);
        setFile(null);
      } else {
        setError(res.data.message || "Upload failed.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleUpload} className="upload-form">
      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        disabled={uploading}
      />
      <button type="submit" disabled={uploading}>
        {uploading ? "Analyzing..." : "Upload & Analyze"}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
};