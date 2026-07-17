import deadLetterQueue from "../queues/deadLetterQueue.js";
import jobQueue from "../queues/jobQueue.js";

class QueueService {
  async addJob(
    jobName,
    data,
    options = {}
  ) {
    return jobQueue.add(
      jobName,
      data,
      {
        ...options,
      }
    );
  }

  async getJob(jobId) {
    return jobQueue.getJob(jobId);
  }

  async removeJob(jobId) {
    const job =
      await jobQueue.getJob(jobId);

    if (!job) {
      return false;
    }

    await job.remove();

    return true;
  }

  async retryJob(jobId) {
    const job =
      await jobQueue.getJob(jobId);

    if (!job) {
      return false;
    }

    await job.retry();

    return true;
  }

  async getJobCounts() {
    return jobQueue.getJobCounts(
      "waiting",
      "active",
      "completed",
      "failed",
      "delayed"
    );
  }

  async getDeadJobs() {

    return deadLetterQueue.getJobs([
        "waiting",
        "completed"
    ]);

}
}

export default new QueueService();