import express, { type Application } from "express";
import helmet from "helmet";
import morgan from "morgan";
import env from "../config/env.js";

const app: Application = express();

app.use(helmet());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

export default app;
