import http from "http";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const { default: app } = await import("./app.js");
const { default: connectDB } =
  await import("./core/configs/mongoose.config.js");
const { attachRealtime } =
  await import("./modules/realtime/realtime.service.js");

const server = http.createServer(app);

attachRealtime(server);
connectDB();

const port = Number(process.env.PORT) || 3000;

server.listen(port, "0.0.0.0", () => {
  console.log(`SIPAT server is running on port ${port}`);
});
