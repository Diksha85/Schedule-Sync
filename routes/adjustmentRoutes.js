import express from "express";
import { adjustLecture } from "../controllers/adjustmentController.js";

const router = express.Router();

router.post("/", adjustLecture);

export default router;
