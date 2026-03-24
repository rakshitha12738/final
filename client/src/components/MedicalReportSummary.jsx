export const MedicalReportSummary = ({ summary }) => {
  if (!summary) return null;
  return (
    <div className="medical-summary-card">
      <h2>Patient Details</h2>
      <p><b>Name:</b> {summary["Patient Name"]}</p>
      <p><b>Age:</b> {summary["Age"]}</p>
      <p><b>Gender:</b> {summary["Gender"]}</p>
      <h3>Medical Information</h3>
      <p><b>Diagnosed Conditions:</b> {summary["Diagnosed Conditions"]}</p>
      <p><b>Medications:</b> {summary["Medications"]}</p>
      <p><b>Allergies:</b> {summary["Allergies"]}</p>
      <h3>Test Results</h3>
      <p><b>Important Test Results:</b> {summary["Important Test Results"]}</p>
      <h3>Doctor Notes</h3>
      <p>{summary["Doctor Notes"]}</p>
      <h3>AI Summary</h3>
      <p>{summary["Short Summary (3–4 sentences)"]}</p>
    </div>
  );
};
