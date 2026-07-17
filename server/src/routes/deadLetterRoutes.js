import express from "express";
import { getDeadJobs } from "../controllers/deadLetterController.js";

const router = express.Router();

// GET /api/dead-letter
router.get("/", getDeadJobs);

export default router;