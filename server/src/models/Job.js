import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    bullJobId: {
      type: String,
      unique: true,
      sparse: true,
    },

    taskName: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      default: "demo-job",
    },

    status: {
      type: String,
      enum: [
        "queued",
        "active",
        "completed",
        "failed",
      ],
      default: "queued",
    },

    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    duration: {
      type: Number,
      default: 5,
    },

    shouldFail: {
      type: Boolean,
      default: false,
    },

    result: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    failedReason: {
      type: String,
      default: null,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    failedAt: {
      type: Date,
      default: null,
    },
    workerId: {
    type: String,
    default: null
    },
    processingTime: {
    type: Number,
    default: 0
    },
    retryCount: {
    type: Number,
    default: 0,
     },

    maxRetries: {
    type: Number,
    default: 3,
    },

    logs: [
    {
        message: String,
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
   ],
  },
  {
    timestamps: true,
  }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;