import { Queue } from "bullmq";
import redisConnection from "../config/redis.js";

const jobQueue = new Queue("taskforge-jobs", {
  connection: redisConnection,

  defaultJobOptions: {
    attempts: 3,

    backoff: {
      type: "exponential",
      delay: 2000,
    },

    removeOnComplete: 100,

    removeOnFail: false,
  },
});

export default jobQueue;