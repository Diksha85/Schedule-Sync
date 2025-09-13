// teacherRoutes.js
import express from "express";
import { getLoggedInTeacherTimetable, addLecture } from "../controllers/teacherController.js";
import { isAuthenticated, isTeacher } from "../middleware/authmiddleware.js";
import { getTeacherDashboardStats } from "../controllers/teacherController.js";
import { getTeacherInbox } from "../controllers/teacherController.js";

const router = express.Router();

router.get("/timetable", isAuthenticated, isTeacher, getLoggedInTeacherTimetable);
router.post("/add-lecture", isAuthenticated, addLecture);

router.get("/dashboard-stats", getTeacherDashboardStats);

router.get("/inbox", getTeacherInbox);


export default router;
