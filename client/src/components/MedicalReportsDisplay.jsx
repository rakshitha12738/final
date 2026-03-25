import { useEffect, useState } from "react";
import api from "../api/axios";

export const MedicalReportsDisplay = ({ onReportsLoaded }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/reports");
      
      if (res.data.success) {
        setReports(res.data.reports || []);
        if (onReportsLoaded) {
          onReportsLoaded(res.data.reports || []);
        }
      } else {
        setError(res.data.message || "Failed to fetch reports");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to fetch reports";
      setError(errorMessage);
      console.error("Fetch reports error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (index) => {
    if (!window.confirm("Are you sure you want to delete this report?")) {
      return;
    }

    setDeleting(index);
    try {
      const res = await api.delete(`/reports/${index}`);
      
      if (res.data.success) {
        setReports(res.data.reports || []);
        if (onReportsLoaded) {
          onReportsLoaded(res.data.reports || []);
        }
      } else {
        setError(res.data.message || "Failed to delete report");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to delete report";
      setError(errorMessage);
      console.error("Delete report error:", err);
    } finally {
      setDeleting(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  return (
    <div className="medical-reports-display">
      <h3>Medical Reports</h3>

      {error && <div className="error-message">{error}</div>}

      {reports.length === 0 ? (
        <p className="no-reports">No medical reports uploaded yet.</p>
      ) : (
        <div className="reports-list">
          {reports.map((report, index) => (
            <div key={index} className="report-item">
              <div className="report-info">
                <a
                  href={`http://localhost:5001${report.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="report-name"
                  title="Open PDF in new tab"
                >
                  📄 {report.fileName}
                </a>
                <div className="report-meta">
                  <span className="report-size">{formatFileSize(report.fileSize)}</span>
                  <span className="report-date">{formatDate(report.uploadedAt)}</span>
                </div>
              </div>
              <button
                className="delete-btn"
                onClick={() => handleDelete(index)}
                disabled={deleting === index}
                title="Delete this report"
              >
                {deleting === index ? "Deleting..." : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="reports-info">
        <p className="info-text">
          You can store up to 3 medical reports. Click on a file name to view or download it.
        </p>
      </div>
    </div>
  );
};
