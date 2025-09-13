import Leave from "../models/Leave.js";
import { io } from "../server.js"; 

export const applyLeave = async (req, res) => {
  try {
    const { leaveDate, leaveReason } = req.body;
    const teacherEmail = req.session.user.email;

    if (!leaveDate || !leaveReason) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const newLeave = new Leave({ teacherEmail, leaveDate, leaveReason });
    await newLeave.save();

    // Emit new leave to admin dashboard
    io.emit("newLeaveRequest", newLeave);

    res.json({ success: true, message: "Leave applied successfully." });
  } catch (error) {
    console.error("Apply Leave Error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};
