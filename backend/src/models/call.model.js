import mongoose from "mongoose";

const callSchema = new mongoose.Schema(
  {
    callId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    callerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    callType: {
      type: String,
      enum: ["audio", "video"],
      required: true,
    },
    status: {
      type: String,
      enum: ["missed", "rejected", "completed", "failed"],
      required: true,
      index: true,
    },
    duration: {
      type: Number, // in seconds
      default: 0,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
    },
    endReason: {
      type: String,
      enum: ["normal", "timeout", "rejected", "busy", "connection_failed", "user_offline"],
    },
    isSeen: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Compound indexes for efficient call history queries
callSchema.index({ callerId: 1, createdAt: -1 });
callSchema.index({ recipientId: 1, createdAt: -1 });
callSchema.index({ recipientId: 1, status: 1, isSeen: 1 });

const Call = mongoose.model("Call", callSchema);
export default Call;
