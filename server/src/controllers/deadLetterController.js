import queueService from "../services/queueService.js";

export const getDeadJobs = async (
    req,
    res
) => {

    const jobs =
    await queueService.getDeadJobs();

    res.json({

        success:true,

        count:jobs.length,

        jobs

    });

};