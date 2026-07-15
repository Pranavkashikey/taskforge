import dotenv from "dotenv";
import { Worker } from "bullmq";

import redisConnection from "../config/redis.js";
import connectDB from "../config/db.js";
import Job from "../models/Job.js";

dotenv.config();

const sleep = (seconds) => {
  return new Promise((resolve) => {
    setTimeout(resolve, seconds * 1000);
  });
};

const startWorker = async () => {
  try {
    await connectDB();

    const worker = new Worker(
      "taskforge-jobs",

      async (job) => {
        console.log(`\nStarted Job ${job.id}`);

        const {
          mongoJobId,
          taskName,
          duration = 5,
          shouldFail = false,
        } = job.data;

        // Job is now active
        await Job.findByIdAndUpdate(
          mongoJobId,
          {
            status: "active",
            startedAt: new Date(),
          }
        );

        if (shouldFail) {
          throw new Error(
            "Intentional job failure"
          );
        }

        for (let i = 1; i <= duration; i++) {
          await sleep(1);

          const progress = Math.round(
            (i / duration) * 100
          );

          // Update BullMQ progress
          await job.updateProgress(progress);

          // Update MongoDB progress
          await Job.findByIdAndUpdate(
            mongoJobId,
            {
              progress,
            }
          );

          console.log(
            `Job ${job.id}: ${progress}% completed`
          );
        }

        return {
          success: true,
          message:
            `${taskName} completed successfully`,
        };
      },

      {
        connection: redisConnection,
      }
    );

    worker.on(
      "completed",
      async (job, result) => {
        try {
          await Job.findByIdAndUpdate(
            job.data.mongoJobId,
            {
              status: "completed",
              progress: 100,
              result,
              completedAt: new Date(),
            }
          );

          console.log(
            `Job ${job.id} completed`
          );
        } catch (error) {
          console.error(
            "Failed to update completed job:",
            error.message
          );
        }
      }
    );

    worker.on(
      "failed",
      async (job, error) => {
        try {
          if (job?.data?.mongoJobId) {
            await Job.findByIdAndUpdate(
              job.data.mongoJobId,
              {
                status: "failed",
                failedReason: error.message,
                failedAt: new Date(),
              }
            );
          }

          console.error(
            `Job ${job?.id} failed:`,
            error.message
          );
        } catch (dbError) {
          console.error(
            "Failed to update failed job:",
            dbError.message
          );
        }
      }
    );

    console.log(
      "TaskForge Worker started..."
    );
  } catch (error) {
    console.error(
      "Worker failed to start:",
      error.message
    );

    process.exit(1);
  }
};

startWorker();