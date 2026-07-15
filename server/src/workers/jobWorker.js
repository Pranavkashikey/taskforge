import dotenv from "dotenv";
import { Worker } from "bullmq";
import redisConnection from "../config/redis.js";

dotenv.config();

const sleep = (seconds) => {
  return new Promise((resolve) => {
    setTimeout(resolve, seconds * 1000);
  });
};

const worker = new Worker(
  "taskforge-jobs",

  async (job) => {
    console.log(`\nStarted Job ${job.id}`);
    console.log("Job Data:", job.data);

    const duration = job.data.duration || 5;

    for (let i = 1; i <= duration; i++) {
      await sleep(1);

      const progress = Math.round((i / duration) * 100);

      await job.updateProgress(progress);

      console.log(`Job ${job.id}: ${progress}% completed`);
    }

    return {
      success: true,
      message: `${job.data.taskName} completed successfully`,
    };
  },

  {
    connection: redisConnection,
  }
);

worker.on("completed", (job, result) => {
  console.log(`Job ${job.id} completed`);
  console.log("Result:", result);
});

worker.on("failed", (job, error) => {
  console.error(`Job ${job?.id} failed`);
  console.error(error.message);
});

console.log("TaskForge Worker started...");