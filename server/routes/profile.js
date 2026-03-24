import crypto from "crypto";
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { PatientProfile } from "../models/PatientProfile.js";

const router = express.Router();

function newPublicToken() {
  return crypto.randomBytes(18).toString("hex");
}

router.get("/", authMiddleware, async (req, res) => {
  try {
    let profile = await PatientProfile.findOne({ userId: req.user.id });
    if (profile && !profile.publicToken) {
      profile.publicToken = newPublicToken();
      await profile.save();
    }
    res.json({ profile: profile || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/", authMiddleware, async (req, res) => {
  try {
    const existing = await PatientProfile.findOne({ userId: req.user.id });
    const publicToken = existing?.publicToken || newPublicToken();

    const update = {
      userId: req.user.id,
      publicToken,
      bloodGroup: req.body.bloodGroup,
      dob: req.body.dob,
      allergies: Array.isArray(req.body.allergies) ? req.body.allergies : [],
      conditions: Array.isArray(req.body.conditions) ? req.body.conditions : [],
      medications: Array.isArray(req.body.medications) ? req.body.medications : [],
      emergencyContacts: Array.isArray(req.body.emergencyContacts)
        ? req.body.emergencyContacts
        : []
    };

    const profile = await PatientProfile.findOneAndUpdate(
      { userId: req.user.id },
      update,
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.json({ profile: profile.toJSON() });
  } catch (err) {
    console.error(err);
    if (err?.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Could not save profile. Try again." });
    }
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/regenerate-token", authMiddleware, async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: "No profile to share yet" });
    }
    profile.publicToken = newPublicToken();
    await profile.save();
    return res.json({ profile: profile.toJSON() });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Try again in a moment" });
    }
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
