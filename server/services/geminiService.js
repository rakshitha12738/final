import { GoogleGenerativeAI } from "@google/generative-ai";
console.log("ENV CHECK:", process.env.GOOGLE_GEMINI_API_KEY);
export const analyzeMedicalReport = async (reportText) => {
  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    throw new Error("GOOGLE_GEMINI_API_KEY is not set in environment variables");
  }


  try {
    // Display the OCR (reportText) data in the terminal
    console.log("OCR Data (reportText):\n", reportText);

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model: "models/gemini-flash-latest",
    });

    const prompt = `
You are a medical data extraction assistant.

Analyze the medical report and return ONLY valid JSON.
Do not include explanations, markdown, or extra text.

Return in this format:

{
  "hemoglobin": {
    "value": "",
    "normal_range": "",
    "status": "low | normal | high"
  },
  "blood_pressure": {
    "value": "",
    "status": ""
  },
  "blood_sugar": {
    "value": "",
    "status": ""
  },
  "cholesterol": {
    "value": "",
    "status": ""
  },
  "key_findings": [],
  "summary": ""
}

If a value is missing return null.

Medical report text:
${reportText.slice(0, 15000)}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;

    let text = response.text();

    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    let extractedData;

    try {
      extractedData = JSON.parse(text);
    } catch (err) {
      console.error("Gemini returned invalid JSON:", text);
      throw new Error("Failed to parse Gemini response");
    }

    return extractedData;
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to analyze report with Gemini: ${error.message}`);
  }
};