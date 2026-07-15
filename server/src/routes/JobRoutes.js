import express from "express";

import {
  createJob,
  getAllJobs,
  getJobStatus,
  getQueueStats,
} from "../controllers/jobController.js";

const router = express.Router();

router.post("/", createJob);

router.get("/", getAllJobs);

router.get("/stats", getQueueStats);

router.get("/:id", getJobStatus);

export default router;