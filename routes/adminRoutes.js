import express from "express";
import {
  getPendingLeaves,
  updateLeaveStatus,
  renderAdminDashboard,
   getApprovedLeaves,
   getLeaveLectures
} from "../controllers/adminController.js";
import { isAuthenticated, isAdmin } from "../middleware/authmiddleware.js";

const router = express.Router();



router.get("/dashboard", isAuthenticated,isAdmin, renderAdminDashboard);

router.get("/pending-leaves", isAdmin, getPendingLeaves);

router.get("/approved-leaves", getApprovedLeaves);
router.get("/leave-lectures/:id", isAdmin, getLeaveLectures);
router.post("/update-leave/:id", isAuthenticated, isAdmin, updateLeaveStatus);

export default router;
