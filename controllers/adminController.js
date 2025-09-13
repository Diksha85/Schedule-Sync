import Leave from "../models/Leave.js";
import User from "../models/userModel.js";


export const getPendingLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ status: "Pending" });
    res.json({ success: true, leaves });
  } catch (err) {
    console.error("❌ Error in getPendingLeaves:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const leaveId = req.params.id;

    const leave = await Leave.findById(leaveId);
    if (!leave) {
      return res.status(404).json({ success: false, message: "Leave not found" });
    }

    leave.status = status;
    await leave.save();

    res.json({ success: true, message: `Leave ${status.toLowerCase()}` });
  } catch (err) {
    console.error("❌ Error in updateLeaveStatus:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const renderAdminDashboard = async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" }, "email");
    res.render("adminDashboard", {
      user: req.session.user,
      teacherEmails: teachers,
    });
  } catch (err) {
    console.error("❌ Error in renderAdminDashboard:", err);
    res.status(500).send("Error loading admin dashboard");
  }
};
export const getApprovedLeaves = async (req, res) => {
  try {
    const approvedLeaves = await Leave.find({ status: "Approved" });
    res.json({ success: true, leaves: approvedLeaves });
  } catch (err) {
    console.error("Error fetching approved leaves:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const getLeaveLectures = async (req, res) => {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  try {
    const leaveId = req.params.id;
    const leave = await Leave.findById(leaveId);
    if (!leave) return res.status(404).json({ success: false, message: "Leave not found" });

    const teacher = await User.findOne({ email: leave.teacherEmail, role: "teacher" });
    if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });

    const leaveDay = new Date(leave.leaveDate).toLocaleDateString("en-US", { weekday: "long" });
    const lectures = teacher.lectures.filter(l => l.day === leaveDay);

    res.json({
      success: true,
      leave,
      teacherEmail: teacher.email,
      leaveDate: leave.leaveDate,
      lectures
    });
  } catch (err) {
    console.error("Error in getLeaveLectures:", err);
    res.status(500).json({ success: false, message: "Error fetching lectures" });
  }
};
