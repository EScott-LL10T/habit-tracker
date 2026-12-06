import express from "express";
import cors from "cors";
import { config } from "./config.js";
import apiRouter from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: config.clientOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.use("/api", apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
