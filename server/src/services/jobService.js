import Job from "../models/Job.js";

class JobService {

    async create(data){

        return Job.create(data);

    }

    async update(id,data){

        return Job.findByIdAndUpdate(
            id,
            data,
            {
                new:true
            }
        );

    }

    async findById(id){

        return Job.findById(id);

    }

}

export default new JobService();