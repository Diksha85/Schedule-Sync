import mongoose from "mongoose";

const adjustmentSchema = new mongoose.Schema({
  originalTeacher: { type: String, required: true }, 
  substituteTeacher: { type: String, required: true },
  lectureNumber: { type: String, required: true },
  subjectName: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  roomNumber: { type: String, required: true },
  date: { type: String, required: true }, 
  day: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Adjustment", adjustmentSchema);
