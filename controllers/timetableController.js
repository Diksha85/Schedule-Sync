import User from "../models/userModel.js";


export const addLecture = async (req, res) => {
  try {
    const { email, day, lectureNumber, subjectName, startTime, endTime, roomNumber } = req.body;

    if (!email || !day || !lectureNumber || !subjectName || !startTime || !endTime || !roomNumber) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const teacher = await User.findOne({ email, role: "teacher" });
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    teacher.lectures.push({
      day,
      lectureNumber,
      subjectName,
      startTime,
      endTime,
      roomNumber,
    });

    await teacher.save();

    return res.json({
      success: true,
      message: "Lecture added successfully!",
      lectures: teacher.lectures,
    });
  } catch (err) {
    console.error("❌ Error in addLecture:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const getTeacherTimetable = async (req, res) => {
  try {
    const { email } = req.params;

    const teacher = await User.findOne({ email, role: "teacher" });
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    return res.json({
      success: true,
      lectures: teacher.lectures || [],
    });
  } catch (err) {
    console.error("❌ Error in getTeacherTimetable:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const getLoggedInTeacherTimetable = async (req, res) => {
  try {
    if (!req.session.user || req.session.user.role !== "teacher") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const teacher = await User.findOne({ email: req.session.user.email, role: "teacher" });
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    return res.json({
      success: true,
      lectures: teacher.lectures || [],
    });
  } catch (err) {
    console.error("❌ Error in getLoggedInTeacherTimetable:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteLecture = async (req, res) => {
  try {
    const { lectureId } = req.params;

    if (!lectureId) {
      return res.status(400).json({ success: false, message: "Lecture ID is required" });
    }

    const teacher = await User.findOne({ "lectures._id": lectureId, role: "teacher" });
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Lecture/Teacher not found" });
    }

    teacher.lectures = teacher.lectures.filter(
      (lecture) => lecture._id.toString() !== lectureId
    );

    await teacher.save();

    return res.json({
      success: true,
      message: "Lecture deleted successfully",
      lectures: teacher.lectures,
    });
  } catch (err) {
    console.error("❌ Error in deleteLecture:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
