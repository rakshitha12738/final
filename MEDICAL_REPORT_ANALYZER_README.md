# Medical Report PDF Analyzer - Implementation Guide

## Overview

This implementation adds a **Medical Report PDF Analyzer** feature to the LiveQR healthcare web app. The system allows users to upload medical PDF reports, automatically extracts health metrics using Google Gemini AI, and updates their patient profile with the extracted data.

## Architecture

### Backend Components

1. **Routes** (`/routes/medicalReport.js`)
   - `POST /api/medical-report/upload` - Upload and process PDF
   - `GET /api/medical-report/data` - Retrieve user's medical data
   - `DELETE /api/medical-report/:reportIndex` - Delete a report

2. **Controllers** (`/controllers/medicalReportController.js`)
   - `uploadMedicalReport()` - Main upload handler
   - `getMedicalData()` - Retrieve medical data
   - `deleteReport()` - Remove report from history

3. **Services**
   - `pdfParser.js` - Extracts text from PDF files using pdf-parse
   - `geminiService.js` - Sends extracted text to Google Gemini API for analysis

4. **Models**
   - Updated `PatientProfile.js` with:
     - `medicalData` object containing hemoglobin, bloodPressure, bloodSugar, cholesterol
     - `reports` array for maintaining report history
     - `lastUpdated` timestamp

### Frontend Components

1. **MedicalReportUpload.jsx** (`/components/`)
   - Drag-and-drop file upload interface
   - File validation (PDF only, max 10MB)
   - Loading state with spinner
   - Success/error notifications

2. **MedicalDataDisplay.jsx** (`/components/`)
   - Displays extracted medical metrics
   - Shows status badges (low/normal/high)
   - Displays key findings
   - Shows report history with timestamps
   - Summary of latest report

3. **ProfileSetup.jsx** (Updated)
   - Integrated upload and display components
   - Only visible in edit mode
   - Loads existing medical data on profile view

## Setup Instructions

### 1. Install Dependencies

The required packages are already in `package.json`:
- `pdf-parse` - PDF text extraction
- `multer` - File upload handling
- `@google/generative-ai` - Gemini API client

```bash
cd server && npm install
```

### 2. Configure Environment Variables

Create or update `.env` file in the server directory:

```env
# Server Configuration
PORT=5001
MONGO_URI=mongodb://localhost:27017/authdb
JWT_SECRET=your-secret-key-change-in-production

# Google Gemini API
GOOGLE_GEMINI_API_KEY=your-api-key-from-google
```

**To get a Gemini API key:**
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it into your `.env` file

### 3. Directory Structure

The upload directory is automatically created at:
```
server/uploads/reports/
```

This stores all uploaded PDF files with timestamped filenames.

## Feature Flow

### Step 1: User Uploads PDF
- User visits Profile Edit page
- Sees "Upload Medical Report" section
- Drags/drops or selects a PDF file (max 10MB)

### Step 2: PDF Processing
- Server receives file via multipart/form-data
- Validates file type (PDF only)
- Validates file size (10MB max)
- Temporarily stores PDF in `uploads/reports/`

### Step 3: Text Extraction
- `pdfParser.extractTextFromPDF()` extracts all text
- Returns raw PDF text content

### Step 4: AI Analysis
- `geminiService.analyzeMedicalReport()` sends text to Gemini API
- Gemini analyzes and returns JSON with:
  ```json
  {
    "hemoglobin": {
      "value": "10.2 g/dL",
      "normal_range": "12.0-17.5",
      "status": "low"
    },
    "blood_pressure": {
      "value": "140/90 mmHg",
      "status": "high"
    },
    "blood_sugar": {
      "value": "120 mg/dL",
      "status": "normal"
    },
    "cholesterol": {
      "value": "200 mg/dL",
      "status": "normal"
    },
    "key_findings": [
      "Hemoglobin levels are below normal range",
      "Slightly elevated blood pressure"
    ],
    "summary": "The report indicates mild anemia and elevated blood pressure. Monitoring and consultation recommended."
  }
  ```

### Step 5: Profile Update
- Updates `PatientProfile.medicalData` with extracted values
- Only updates fields that have values (null values are skipped)
- Adds report to history array (keeps last 10 reports)
- Records filename, upload time, and summary

### Step 6: Display Results
- Frontend receives updated profile data
- Shows extracted metrics in cards with status badges
- Displays key findings as bullet points
- Shows full summary text
- Maintains report history with timestamps

## API Reference

### Upload Medical Report
```
POST /api/medical-report/upload
Headers: Authorization: Bearer {token}, Content-Type: multipart/form-data
Body: file (PDF)

Response:
{
  "success": true,
  "message": "Medical report processed successfully",
  "extractedData": { ... },
  "profile": { ... }
}
```

### Get Medical Data
```
GET /api/medical-report/data
Headers: Authorization: Bearer {token}

Response:
{
  "success": true,
  "medicalData": {
    "hemoglobin": { ... },
    "bloodPressure": { ... },
    "lastUpdated": "2024-03-24T10:30:00Z"
  },
  "reports": [ ... ]
}
```

### Delete Report
```
DELETE /api/medical-report/:reportIndex
Headers: Authorization: Bearer {token}

Response:
{
  "success": true,
  "message": "Report deleted successfully",
  "reports": [ ... ]
}
```

## Error Handling

The system handles these errors gracefully:

1. **No file uploaded** → Returns 400 error
2. **Wrong file type** → Returns 400, deletes file
3. **File too large** → Returns 400, deletes file
4. **Empty PDF** → Returns 400, deletes file
5. **Gemini API error** → Returns 500 with error message
6. **Database error** → Returns 500 with error message
7. **Malformed Gemini response** → Returns 500

All errors are logged to console for debugging.

## Security Features

1. **File Validation**
   - Only PDF files accepted
   - Maximum 10MB file size
   - Original filename preserved but system generates unique names

2. **Authentication**
   - All endpoints require JWT token
   - User can only access their own data

3. **Database**
   - Uses MongoDB transactions where needed
   - Validates all input data

## Limitation & Best Practices

1. **PDF Quality**
   - Works best with scanned/digital PDFs with extractable text
   - Image-based PDFs (scans) won't extract text properly
   - OCR is not implemented

2. **Gemini API**
   - Costs per API call
   - Rate limits apply to free tier
   - Review [Google's Pricing](https://ai.google.dev/pricing)

3. **Medical Data**
   - This is an AI-assisted extraction tool
   - Should not replace professional medical interpretation
   - Always verify extracted values with healthcare provider

## Testing

### Test Upload Flow
```bash
# 1. Create a sample PDF with medical data
# 2. Go to Profile Edit page
# 3. Click "Upload Medical Report"
# 4. Select your PDF
# 5. Verify extraction results
```

### Test API Directly
```bash
# Upload test
curl -X POST http://localhost:5001/api/medical-report/upload \
  -H "Authorization: Bearer {token}" \
  -F "file=@test-report.pdf"

# Get data
curl http://localhost:5001/api/medical-report/data \
  -H "Authorization: Bearer {token}"
```

## Troubleshooting

### API Key Issues
- Verify `GOOGLE_GEMINI_API_KEY` is set in `.env`
- Check API is enabled in Google Cloud Console
- Ensure API key has appropriate permissions

### PDF Parsing Issues
- Verify PDF is not encrypted/password protected
- Check PDF is not image-based (requires OCR)
- Ensure PDF contains extractable text

### Upload Fails
- Verify file is actually a PDF
- Check file size is under 10MB
- Check network connection
- Review browser console for errors

### Medical Data Not Updating
- Verify patient profile exists
- Check Gemini response contains expected fields
- Review server logs for specific errors

## Future Enhancements

1. **OCR Support** - Add image-based PDF handling
2. **Report Comparison** - Track metrics over time with charts
3. **Alerts** - Notify when values go outside normal ranges
4. **Multiple File Upload** - Batch upload functionality
5. **Custom Metrics** - Allow users to define custom health metrics
6. **Export** - Download medical data as PDF/CSV

## File Locations

```
server/
├── controllers/
│   └── medicalReportController.js    (Main upload logic)
├── services/
│   ├── pdfParser.js                  (PDF text extraction)
│   └── geminiService.js              (Gemini API integration)
├── routes/
│   └── medicalReport.js              (API endpoints)
├── models/
│   └── PatientProfile.js             (Updated schema)
├── uploads/
│   └── reports/                      (Stores uploaded PDFs)
└── .env.example                      (Environment template)

client/
├── components/
│   ├── MedicalReportUpload.jsx      (Upload component)
│   └── MedicalDataDisplay.jsx       (Display component)
├── pages/
│   └── ProfileSetup.jsx             (Updated with components)
└── src/
    └── styles.css                   (Added styling)
```

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review server logs for errors
3. Verify all environment variables are set
4. Test with a simple PDF first
5. Check network tab in browser DevTools for API responses
