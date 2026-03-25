import express from "express";
import { uploadMedicalReport, getMedicalReports, deleteMedicalReport } from "../controllers/medicalReportController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import multer from "multer";

const router = express.Router();

// Multer config: 10MB, PDF only
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed"));
  },
  dest: "uploads/reports/"
});

router.post("/upload", authMiddleware, upload.single("report"), uploadMedicalReport);
router.get("/", authMiddleware, getMedicalReports);
router.delete("/:reportIndex", authMiddleware, deleteMedicalReport);

export default router;
