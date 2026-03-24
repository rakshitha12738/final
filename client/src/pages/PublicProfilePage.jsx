import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios.js";

export function PublicProfilePage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setError("Invalid link.");
      setLoading(false);
      return;
    }
    let cancelled = false;
    api
      .get(`/public/profile/${encodeURIComponent(token)}`)
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const message =
            err.response?.status === 404
              ? "This profile link is not available."
              : err.response?.data?.message || "Could not load this profile.";
          setError(message);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="public-view">
        <div className="card public-card public-card--loading">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="public-view">
        <div className="card public-card">
          <p className="public-badge public-badge--soft">LiveQR</p>
          <h1 className="public-title">Profile unavailable</h1>
          <p className="public-lead">{error || "Something went wrong."}</p>
          <Link to="/login" className="btn-primary btn-primary--inline">
            Sign in to LiveQR
          </Link>
        </div>
      </div>
    );
  }

  const { displayName, profile } = data;
  const meds = profile.medications || [];
  const contacts = profile.emergencyContacts || [];

  return (
    <div className="public-view">
      <div className="public-hero">
        <p className="public-badge">Emergency health summary</p>
        <h1 className="public-name">{displayName}</h1>
        <p className="public-hint">
          Shared via LiveQR. If this is an emergency, call local emergency services first.
        </p>
      </div>

      <div className="public-grid">
        <section className="card public-card public-panel">
          <h2 className="public-panel-title">Vitals</h2>
          <dl className="public-dl">
            <div>
              <dt>Blood group</dt>
              <dd>{profile.bloodGroup || "—"}</dd>
            </div>
            <div>
              <dt>Date of birth</dt>
              <dd>
                {profile.dob ? new Date(profile.dob).toLocaleDateString() : "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card public-card public-panel">
          <h2 className="public-panel-title">Allergies</h2>
          {profile.allergies?.length ? (
            <ul className="public-tags">
              {profile.allergies.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          ) : (
            <p className="public-empty">None listed</p>
          )}
        </section>

        <section className="card public-card public-panel">
          <h2 className="public-panel-title">Conditions</h2>
          {profile.conditions?.length ? (
            <ul className="public-tags">
              {profile.conditions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ) : (
            <p className="public-empty">None listed</p>
          )}
        </section>

        <section className="card public-card public-panel public-panel--wide">
          <h2 className="public-panel-title">Medications</h2>
          {meds.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                  </tr>
                </thead>
                <tbody>
                  {meds.map((m, i) => (
                    <tr key={i}>
                      <td>{m.name}</td>
                      <td>{m.dosage}</td>
                      <td>{m.frequency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="public-empty">None listed</p>
          )}
        </section>

        <section className="card public-card public-panel public-panel--wide">
          <h2 className="public-panel-title">Emergency contacts</h2>
          {contacts.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Relationship</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((c, i) => (
                    <tr key={i}>
                      <td>{c.name}</td>
                      <td>{c.relationship}</td>
                      <td>
                        <a href={`tel:${String(c.phone).replace(/\s/g, "")}`}>{c.phone}</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="public-empty">None listed</p>
          )}
        </section>
      </div>

      <p className="public-footer-note">
        Information is provided by the account holder.{" "}
        <Link to="/register">Create your own LiveQR profile</Link>
      </p>
    </div>
  );
}
