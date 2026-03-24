import fs from "fs";
import { PDFParse } from "pdf-parse";

/**
 * Extract text content from a PDF file
 * @param {string} filePath - Path to the PDF file
 * @returns {Promise<string>} - Extracted text from the PDF
 */
export const extractTextFromPDF = async (filePath) => {
  let parser = null;
  try {
    const fileBuffer = fs.readFileSync(filePath);
    parser = new PDFParse({ data: fileBuffer });
    const result = await parser.getText();
    return result.text;
  } catch (error) {
    console.error("PDF parsing error:", error);
    throw new Error(`Failed to parse PDF: ${error.message}`);
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
};
