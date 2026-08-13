const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema(
  {
    documentName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    addedOn: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const CaseSchema = new mongoose.Schema(
  {
    caseNumber: {
      type: String,
      required: [true, "Case number is required"],
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Case title is required"],
      trim: true,
    },
    caseType: {
      type: String,
      trim: true,
      default: "Civil",
    },
    description: {
      type: String,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client is required"],
    },
    lawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lawyer",
      required: [true, "Assigned lawyer is required"],
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Closed"],
      default: "Pending",
    },
    courtName: {
      type: String,
      trim: true,
    },
    filingDate: {
      type: Date,
      default: Date.now,
    },
    documents: [DocumentSchema],
  },
  { timestamps: true }
);

CaseSchema.index({ caseNumber: "text", title: "text", description: "text" });

module.exports = mongoose.model("Case", CaseSchema);
