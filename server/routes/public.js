import express from "express";
import { PatientProfile } from "../models/PatientProfile.js";

const router = express.Router();

router.get("/profile/:token", async (req, res) => {
  try {
    const raw = req.params.token;
    const token = typeof raw === "string" ? raw.trim() : "";
    if (!token || token.length < 16) {
      return res.status(400).json({ message: "Invalid link" });
    }

    const profile = await PatientProfile.findOne({ publicToken: token }).populate(
      "userId",
      "name"
    );

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const u = profile.userId;
    const displayName = u?.name || "Profile";

    return res.json({
      displayName,
      profile: {
        bloodGroup: profile.bloodGroup,
        dob: profile.dob,
        allergies: profile.allergies || [],
        conditions: profile.conditions || [],
        medications: profile.medications || [],
        emergencyContacts: profile.emergencyContacts || []
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
