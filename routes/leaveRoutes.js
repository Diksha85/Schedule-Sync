import express from "express";
import { applyLeave } from "../controllers/leaveController.js";

const router = express.Router();

function isTeacher(req, res, next) {
  if (req.session.user && req.session.user.role === "teacher") {
    return next();
  }
  return res.status(401).json({ success: false, message: "Unauthorized" });
}



router.post("/apply-leave", isTeacher, applyLeave);

export default router;
