import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";

import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import boardRoutes from "./routes/boardRoutes.js";
import cardRoutes from "./routes/cardRoutes.js";
import labelRoutes from "./routes/labelRoutes.js";
import listRoutes from "./routes/listRoutes.js";
import metaRoutes from "./routes/metaRoutes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/meta", metaRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/lists", listRoutes);
app.use("/api/cards", cardRoutes);
app.use("/api/labels", labelRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
