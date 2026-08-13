const mongoose = require("mongoose");

const HearingSchema = new mongoose.Schema(
  {
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Case",
      required: [true, "Case is required"],
    },
    hearingDate: {
      type: Date,
      required: [true, "Hearing date is required"],
    },
    hearingTime: {
      type: String,
      required: [true, "Hearing time is required"],
    },
    courtRoom: {
      type: String,
      trim: true,
    },
    judge: {
      type: String,
      trim: true,
    },
    purpose: {
      type: String,
      trim: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Postponed", "Cancelled"],
      default: "Scheduled",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Hearing", HearingSchema);
