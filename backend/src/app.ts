import express from "express";
import { clerkMiddleware } from "@clerk/express";
import cookieParser from "cookie-parser";
import cors from "cors";

import router from "./routes/index.route.js";
import requestLogger from "./middleware/requestLogger.middleware.js";
import realtimeInternalRoutes from "./modules/realtime/realtime.route.js";

const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use("/internal/realtime", realtimeInternalRoutes);
app.use(cookieParser());
app.use(clerkMiddleware());
app.use(requestLogger);

app.use("/api/v1", router);

app.get("/ping", async (req, res): Promise<void> => {
  res.send("SIPAT server is alive!");
});

export default app;
