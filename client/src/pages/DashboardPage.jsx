import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios.js";

import { useAuth } from "../context/AuthContext.jsx";
import { ProfileQrCard } from "../components/ProfileQrCard.jsx";
import { UploadMedicalReport } from "../components/UploadMedicalReport.jsx";
import { MedicalReportsDisplay } from "../components/MedicalReportsDisplay.jsx";


export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [patientProfile, setPatientProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reportKey, setReportKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/profile")
      .then((res) => {
        if (!cancelled) {
          setPatientProfile(res.data.profile);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const message =
            err.response?.data?.message || "Failed to load your profile.";
          setError(message);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);


  if (loading) {
    return (
      <div className="dashboard">
        <div className="card dashboard-card dashboard-card--loading">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
        </div>
      </div>
    );
  }


  if (error) {
    return (
      <div className="dashboard">
        <div className="card dashboard-card">
          <p className="error-banner">{error}</p>
          <button type="button" className="btn-primary" onClick={() => navigate(0)}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  const hasProfile = Boolean(patientProfile);

  const handleUploadSuccess = () => {
    // Trigger a refresh of the reports display by changing the key
    setReportKey((prev) => prev + 1);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-hero">
        <p className="eyebrow">Welcome back</p>
        <h1 className="dashboard-title">{user?.name || "Account"}</h1>
        <p className="dashboard-sub">
          {user?.email}
          {user?.createdAt && (
            <span className="dashboard-meta">
              {" "}
              · Joined {new Date(user.createdAt).toLocaleDateString()}
            </span>
          )}
        </p>
      </div>

      <section className="card dashboard-card">
        <h2>Medical Reports</h2>
        <p className="section-description">Upload and manage your medical reports (PDF files). Store up to 3 reports.</p>
        <UploadMedicalReport onUploadSuccess={handleUploadSuccess} />
      </section>

      <section className="card dashboard-card">
        <MedicalReportsDisplay key={reportKey} onReportsLoaded={() => {}} />
      </section>

      {!hasProfile ? (
        <section className="card dashboard-card dashboard-card--cta" aria-labelledby="setup-heading">
          <div className="cta-icon" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 3v3m0 12v3M4.22 4.22l2.12 2.12m11.32 11.32l2.12 2.12M3 12h3m12 0h3M4.22 19.78l2.12-2.12m11.32-11.32l2.12-2.12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          <h2 id="setup-heading">Set up your health profile</h2>
          <p className="dashboard-lead">
            Add blood type, allergies, medications, and emergency contacts so first responders have what they need—fast.
          </p>
          <button
            type="button"
            className="btn-primary btn-primary--inline"
            onClick={() => navigate("/profile/setup")}
          >
            Start setup
          </button>
        </section>
      ) : (
        <>
          {patientProfile.publicToken && (
            <ProfileQrCard
              publicToken={patientProfile.publicToken}
              onRegenerated={(p) => setPatientProfile(p)}
            />
          )}

          <section className="card dashboard-card">
            <div className="section-head">
              <h2 className="section-title">Health summary</h2>
              <Link to="/profile/edit" className="text-link">
                Edit profile
              </Link>
            </div>
            <dl className="summary-grid">
              <div className="summary-item">
                <dt>Blood group</dt>
                <dd>{patientProfile.bloodGroup}</dd>
              </div>
              <div className="summary-item">
                <dt>Date of birth</dt>
                <dd>
                  {patientProfile.dob
                    ? new Date(patientProfile.dob).toLocaleDateString()
                    : "—"}
                </dd>
              </div>
              <div className="summary-item summary-item--wide">
                <dt>Allergies</dt>
                <dd>
                  {patientProfile.allergies?.length
                    ? patientProfile.allergies.join(", ")
                    : "None listed"}
                </dd>
              </div>
              <div className="summary-item summary-item--wide">
                <dt>Conditions</dt>
                <dd>
                  {patientProfile.conditions?.length
                    ? patientProfile.conditions.join(", ")
                    : "None listed"}
                </dd>
              </div>
            </dl>
            <div className="stat-row">
              <div className="stat-pill">
                <span className="stat-num">{patientProfile.medications?.length ?? 0}</span>
                <span className="stat-label">Medications</span>
              </div>
              <div className="stat-pill">
                <span className="stat-num">{patientProfile.emergencyContacts?.length ?? 0}</span>
                <span className="stat-label">Emergency contacts</span>
              </div>
            </div>
          </section>

          <div className="dashboard-actions">
            <button
              type="button"
              className="btn-secondary btn-secondary--ghost"
              onClick={() => navigate("/profile/setup")}
            >
              Walkthrough again
            </button>
            <button type="button" className="btn-primary btn-primary--inline" onClick={() => navigate("/profile/edit")}>
              Update details
            </button>
          </div>
        </>
      )}
    </div>
  );
};
