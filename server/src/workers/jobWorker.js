import deadLetterQueue from "../queues/deadLetterQueue.js";
import dotenv from "dotenv";
import { Worker } from "bullmq";

import connectDB from "../config/db.js";
import redisConnection from "../config/redis.js";

import Job from "../models/Job.js";
import { processJob } from "../services/workerService.js";

dotenv.config();

await connectDB();

const WORKER_NAME =
  process.env.WORKER_NAME || "worker-1";

const worker = new Worker(
  "taskforge-jobs",

  async (job) => {
    return processJob(job, WORKER_NAME);
  },

  {
    connection: redisConnection,
    concurrency: 3,
  }
);

console.log(
  `🚀 ${WORKER_NAME} started`
);

worker.on(
  "completed",
  async (job, result) => {
    await Job.findByIdAndUpdate(
      job.data.mongoJobId,
      {
        status: "completed",

        progress: 100,

        completedAt: new Date(),

        processingTime:
          result.processingTime,

        result,

        $push: {
          logs: {
            message:
              "Completed Successfully",
          },
        },
      }
    );

    console.log(
      `[${WORKER_NAME}] Job ${job.id} completed`
    );
  }
);

worker.on(
  "failed",
  async (job, err) => {
    if (!job) return;

    const isLastAttempt =
      job.attemptsMade >= job.opts.attempts;

const update = {
  retryCount: job.attemptsMade,
  $push: {
    logs: {
      message: `Attempt ${job.attemptsMade} failed : ${err.message}`,
    },
  },
};

if (isLastAttempt) {
  await deadLetterQueue.add("failed-job", {
    originalJobId: job.id,
    mongoJobId: job.data.mongoJobId,
    taskName: job.data.taskName,
    reason: err.message,
    payload: job.data,
    failedAt: new Date(),
  });

  await Job.findByIdAndUpdate(job.data.mongoJobId, {
    status: "failed",
    failedReason: err.message,
    failedAt: new Date(),
    retryCount: job.attemptsMade,
    $push: {
      logs: {
        message: "Moved to Dead Letter Queue",
      },
    },
  });
} else {
  await Job.findByIdAndUpdate(job.data.mongoJobId, update);
}

    console.log(
      `[${WORKER_NAME}] Attempt ${job.attemptsMade} failed`
    );
  }
);

process.on(
  "SIGINT",
  async () => {
    console.log(
      "\nStopping worker gracefully..."
    );

    await worker.close();

    console.log(
      "Worker stopped."
    );

    process.exit(0);
  }
);