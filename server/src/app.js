import express from "express";
import cors from "cors";
import jobRoutes from "./routes/JobRoutes.js";
import deadLetterRoutes from "./routes/deadLetterRoutes.js";
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TaskForge server is running"
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/jobs", jobRoutes);
app.use("/api/dead-letter", deadLetterRoutes);

export default app;
