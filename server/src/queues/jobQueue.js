import { Queue } from "bullmq";
import redisConnection from "../config/redis.js";
//taskforge-jobs is the name of the queue, you can change it to whatever you want
const jobQueue = new Queue("taskforge-jobs", {
  connection: redisConnection,
});

export default jobQueue;