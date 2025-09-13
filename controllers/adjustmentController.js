import User from '../models/userModel.js';
import Adjustment from '../models/Adjustment.js'; 

export const adjustLecture = async (req, res) => {
  try {
    const {
      originalTeacher,
      substituteTeacher,
      lectureNumber,
      subjectName,
      startTime,
      endTime,
      roomNumber,
      date
    } = req.body;

    let day = null;
    if (date) {
      const parsedDate = new Date(date);
      if (!isNaN(parsedDate)) {
        day = parsedDate.toLocaleDateString("en-US", { weekday: "long" });
      }
    }

    const original = await User.findOne({ email: originalTeacher });
    if (!original) {
      return res.status(404).json({ success: false, message: "Original teacher not found" });
    }

    const lectureIndex = original.lectures.findIndex(l =>
      l.lectureNumber === lectureNumber &&
      l.subjectName === subjectName &&
      l.startTime === startTime &&
      l.endTime === endTime &&
      l.roomNumber === roomNumber
    );

    if (lectureIndex === -1) {
      return res.status(404).json({ success: false, message: "Lecture not found in original teacher timetable" });
    }

    const [lecture] = original.lectures.splice(lectureIndex, 1);
    await original.save();

  
    const substitute = await User.findOne({ email: substituteTeacher });
    if (!substitute) {
      return res.status(404).json({ success: false, message: "Substitute teacher not found" });
    }

   const parsedDate = date ? new Date(date) : null;
const finalDay = parsedDate && !isNaN(parsedDate)
  ? parsedDate.toLocaleDateString("en-US", { weekday: "long" })
  : (lecture.day || "Monday");   

substitute.lectures.push({
  ...(typeof lecture.toObject === "function" ? lecture.toObject() : lecture),
  day: finalDay,
  date: date || new Date().toISOString().split("T")[0]
});

    const notificationMessage = `Admin has adjusted ${subjectName} (${lectureNumber}) from ${originalTeacher} to your timetable on ${date || "unspecified date"}.`;
    substitute.inbox.push({
      message: notificationMessage,
      read: false,
      timestamp: new Date()
    });
    await substitute.save();

    const adjustment = await Adjustment.create({
      originalTeacher,
      substituteTeacher,
      lectureNumber,
      subjectName,
      startTime,
      endTime,
      roomNumber,
      date: date || null,
      day: day || lecture.day || "Unknown"
    });

    const io = req.app.get("io");
    const connectedTeachers = req.app.get("connectedTeachers");

    if (connectedTeachers && connectedTeachers[substituteTeacher]) {
      io.to(connectedTeachers[substituteTeacher]).emit("adjustment-notification", {
        message: notificationMessage,
        adjustment
      });
    }

    res.json({ success: true, message: "Lecture adjusted successfully", adjustment });
  } catch (error) {
    console.error("❌ adjustLecture error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
