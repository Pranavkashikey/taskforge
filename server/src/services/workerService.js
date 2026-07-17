import Job from "../models/Job.js";
import sleep from "../utils/sleep.js";

export const processJob = async (job, workerName) => {
  const startTime = Date.now();

  const {
    mongoJobId,
    taskName,
    duration,
    shouldFail,
  } = job.data;

  await Job.findByIdAndUpdate(mongoJobId, {
    status: "active",
    workerId: workerName,
    startedAt: new Date(),
    $push: {
      logs: {
        message: `Started by ${workerName}`,
      },
    },
  });

  if (shouldFail) {
    throw new Error("Intentional Failure");
  }

  for (let i = 1; i <= duration; i++) {
    await sleep(1);

    const progress = Math.round((i / duration) * 100);

    await job.updateProgress(progress);

    const update = {
      progress,
    };

    if (
      progress === 25 ||
      progress === 50 ||
      progress === 75 ||
      progress === 100
    ) {
      update.$push = {
        logs: {
          message: `${progress}% completed`,
        },
      };
    }

    await Job.findByIdAndUpdate(
      mongoJobId,
      update
    );
  }

  const processingTime =
    Date.now() - startTime;

  return {
    success: true,
    processingTime,
    message: `${taskName} completed successfully`,
  };
};