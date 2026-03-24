import mongoose from "mongoose";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const medicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const emergencyContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    relationship: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const medicalMetricSchema = new mongoose.Schema(
  {
    value: { type: String, default: null },
    normalRange: { type: String, default: null },
    status: { type: String, enum: ["low", "normal", "high"], default: null }
  },
  { _id: false }
);

const bloodPressureSchema = new mongoose.Schema(
  {
    value: { type: String, default: null },
    status: { type: String, default: null }
  },
  { _id: false }
);

const reportHistorySchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
    summary: { type: String, default: null },
    extractedData: {
      hemoglobin: medicalMetricSchema,
      bloodPressure: bloodPressureSchema,
      bloodSugar: medicalMetricSchema,
      cholesterol: medicalMetricSchema,
      keyFindings: { type: [String], default: [] }
    }
  },
  { _id: false }
);

const patientProfileSchema = new mongoose.Schema(
  {
      userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
    /** Opaque token for public / emergency QR links (no auth). */
    publicToken: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: BLOOD_GROUPS
    },
    dob: {
      type: Date,
      required: true
    },
    allergies: {
      type: [String],
      default: []
    },
    conditions: {
      type: [String],
      default: []
    },
    medications: {
      type: [medicationSchema],
      default: []
    },
    emergencyContacts: {
      type: [emergencyContactSchema],
      default: []
    },
    medicalData: {
      hemoglobin: medicalMetricSchema,
      bloodPressure: bloodPressureSchema,
      bloodSugar: medicalMetricSchema,
      cholesterol: medicalMetricSchema,
      keyFindings: { type: [String], default: [] },
      lastReportSummary: { type: String, default: null },
      lastUpdated: { type: Date, default: null }
    },
    reports: {
      type: [reportHistorySchema],
      default: []
    }
  },
  {
    timestamps: { createdAt: false, updatedAt: true }
  }
);

patientProfileSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const PatientProfile = mongoose.model("PatientProfile", patientProfileSchema);
export { BLOOD_GROUPS };

