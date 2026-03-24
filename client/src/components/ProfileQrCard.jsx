import { useState } from "react";
import QRCode from "react-qr-code";
import api from "../api/axios.js";
import { getPublicProfileUrl } from "../utils/publicProfileUrl.js";

export function ProfileQrCard({ publicToken, onRegenerated }) {
  const profileUrl = getPublicProfileUrl(publicToken);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!profileUrl) return;
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const regenerate = async () => {
    if (
      !window.confirm(
        "Generate a new QR and link? The old QR and link will stop working."
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post("/profile/regenerate-token");
      onRegenerated?.(data.profile);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Could not generate a new link. Try again.";
      window.alert(msg);
    } finally {
      setBusy(false);
    }
  };

  if (!publicToken || !profileUrl) {
    return null;
  }

  return (
    <section className="card dashboard-card qr-section" aria-labelledby="qr-heading">
      <div className="qr-section-inner">
        <div className="qr-copy">
          <h2 id="qr-heading" className="section-title">
            Dynamic emergency QR
          </h2>
          <p className="qr-desc">
            Anyone can scan this code with a phone camera—your shared health summary opens in the
            browser. Update your profile anytime; the same QR keeps working.
          </p>
          <div className="qr-url-row">
            <code className="qr-url">{profileUrl}</code>
            <button type="button" className="btn-secondary btn-secondary--sm" onClick={copy}>
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <button
            type="button"
            className="btn-link-muted"
            onClick={regenerate}
            disabled={busy}
          >
            {busy ? "Updating…" : "Generate new link & QR"}
          </button>
        </div>
        <div className="qr-frame">
          <QRCode
            value={profileUrl}
            size={176}
            bgColor="#ffffff"
            fgColor="#5b4d6e"
            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
            aria-label="QR code linking to emergency health profile"
          />
        </div>
      </div>
    </section>
  );
}
