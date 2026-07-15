import jobQueue from "../queues/jobQueue.js";

export const createJob = async (req, res) => {
  try {
    const { taskName, duration } = req.body;

    if (!taskName) {
      return res.status(400).json({
        success: false,
        message: "taskName is required",
      });
    }

    const job = await jobQueue.add("demo-job", {
      taskName,
      duration: duration || 5,
    });

    return res.status(201).json({
      success: true,
      message: "Job added to queue",
      jobId: job.id,
      data: job.data,
    });
  } catch (error) {
    console.error("Create job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create job",
    });
  }
};