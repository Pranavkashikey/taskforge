import Job from "../models/Job.js";
import jobQueue from "../queues/jobQueue.js";

export const createJob = async (req, res) => {
  try {
    const {
      taskName,
      duration = 5,
      shouldFail = false,
    } = req.body;

    if (!taskName) {
      return res.status(400).json({
        success: false,
        message: "taskName is required",
      });
    }

    // Step 1: Create permanent MongoDB record
    const jobRecord = await Job.create({
      taskName,
      duration,
      shouldFail,
      status: "queued",
    });

    // Step 2: Add job to BullMQ
    const bullJob = await jobQueue.add(
      "demo-job",
      {
        mongoJobId: jobRecord._id.toString(),
        taskName,
        duration,
        shouldFail,
      }
    );

    // Step 3: Save BullMQ job ID
    jobRecord.bullJobId = bullJob.id;
    await jobRecord.save();

    return res.status(201).json({
      success: true,
      message: "Job created successfully",
      job: {
        id: jobRecord._id,
        bullJobId: bullJob.id,
        taskName: jobRecord.taskName,
        status: jobRecord.status,
        progress: jobRecord.progress,
      },
    });
  } catch (error) {
    console.error(
      "Create job error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create job",
    });
  }
};



export const getJobStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error(
      "Get job status error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get job status",
    });
  }
};


export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error(
      "Get all jobs error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get jobs",
    });
  }
};


export const getQueueStats = async (req, res) => {
  try {
    const [
      queued,
      active,
      completed,
      failed,
    ] = await Promise.all([
      Job.countDocuments({
        status: "queued",
      }),

      Job.countDocuments({
        status: "active",
      }),

      Job.countDocuments({
        status: "completed",
      }),

      Job.countDocuments({
        status: "failed",
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        queued,
        active,
        completed,
        failed,
        total:
          queued +
          active +
          completed +
          failed,
      },
    });
  } catch (error) {
    console.error(
      "Get stats error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get job stats",
    });
  }
};