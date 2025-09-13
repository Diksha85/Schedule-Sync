import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema({
  teacherEmail: { type: String, required: true },
  leaveDate: { type: Date, required: true },
  leaveReason: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  createdAt: { type: Date, default: Date.now }
});

const Leave = mongoose.model("Leave", leaveSchema);

export default Leave;
