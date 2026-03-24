import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import publicRoutes from "./routes/public.js";
import medicalReportRoutes from "./routes/medicalReportRoutes.js";

dotenv.config();


console.log("ENV CHECK:", process.env.GOOGLE_GEMINI_API_KEY);
if (!process.env.GOOGLE_GEMINI_API_KEY) {
  console.error("Missing GOOGLE_GEMINI_API_KEY in .env");
  process.exit(1);
}



if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "dev-jwt-secret-change-me";
  console.warn("JWT_SECRET not set; using development default. Set JWT_SECRET in production.");
}

const app = express();
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/authdb";

app.use(
  cors({
    origin: "http://localhost:5175",
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "liveqr-api" });
});

app.get("/api/auth/test", (req, res) => {
  res.send("Direct route works");
});
console.log("Gemini key:", process.env.GOOGLE_GEMINI_API_KEY);
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/reports", medicalReportRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
  });
