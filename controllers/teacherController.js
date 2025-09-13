import User from "../models/userModel.js";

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

    teacher.lectures.push({ day, lectureNumber, subjectName, startTime, endTime, roomNumber });
    await teacher.save();

    res.json({ success: true, message: "Lecture added successfully!", lectures: teacher.lectures });
  } catch (err) {
    console.error("❌ Error in addLecture:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getTeacherDashboardStats = async (req, res) => {
  try {
    if (!req.session.user || req.session.user.role !== "teacher") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const teacher = await User.findOne({ email: req.session.user.email, role: "teacher" });
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    const today = new Date();
    const dayName = today.toLocaleDateString("en-US", { weekday: "long" });

    const todaysLectures = (teacher.lectures || []).filter(lec => 
      lec.day.toLowerCase() === dayName.toLowerCase()
    );

    const now = new Date();
    let totalLectures = todaysLectures.length;
    let totalDone = 0;
    let totalLeft = 0;

    todaysLectures.forEach(lec => {
      const start = new Date(`${today.toDateString()} ${lec.startTime}`);
      const end = new Date(`${today.toDateString()} ${lec.endTime}`);

      if (end < now) {
        totalDone++;
      } else if (start > now) {
        totalLeft++;
      }
    
    });

    return res.json({
      success: true,
      totalLectures,
      totalDone,
      totalLeft,
      todaysSchedules: todaysLectures
    });
  } catch (err) {
    console.error("❌ Error in getTeacherDashboardStats:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const getTeacherInbox = async (req, res) => {
  try {
    if (!req.session.user || req.session.user.role !== "teacher") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const teacher = await User.findOne(
      { email: req.session.user.email, role: "teacher" },
      { inbox: 1 } 
    );

    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    res.json({ success: true, inbox: teacher.inbox });
  } catch (err) {
    console.error("❌ Error fetching inbox:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
