import express from "express";
import {
  addLecture,
  getTeacherTimetable,
  getLoggedInTeacherTimetable,
  deleteLecture
} from "../controllers/timetableController.js";

const router = express.Router();

router.post("/add-lecture", addLecture);

router.get("/get-timetable/:email", getTeacherTimetable);

router.get("/timetable", getLoggedInTeacherTimetable);
router.delete("/delete-lecture/:lectureId", deleteLecture);

export default router;
