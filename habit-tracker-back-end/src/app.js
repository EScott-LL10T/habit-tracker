import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config.js";
import apiRouter from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

if (config.isProduction) {
  // Trust Render's reverse proxy so req.ip and req.protocol reflect the client request.
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: config.clientOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use("/api", apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
