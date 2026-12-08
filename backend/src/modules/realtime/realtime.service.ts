import type { Server as HttpServer } from "node:http";
import { verifyToken } from "@clerk/backend";
import { Redis } from "ioredis";
import { Server } from "socket.io";

import { env } from "../../core/configs/env.config.js";
import { SYSTEM_ROLES } from "../../core/constants/roles.constant.js";
import { UserService } from "../user/user.service.js";
import {
  CITY_ADMIN_ROOM,
  REALTIME_CHANNEL,
  VIDEO_UPDATED_EVENT,
} from "./realtime.types.js";
import type { RealtimeVideoEvent } from "./realtime.types.js";

let io: Server | null = null;

function readToken(socket: {
  handshake: {
    auth?: Record<string, unknown>;
    headers: Record<string, string | string[] | undefined>;
  };
}): string | null {
  const authToken = socket.handshake.auth?.token;

  if (typeof authToken === "string" && authToken.trim()) {
    return authToken;
  }

  const authorization = socket.handshake.headers.authorization;

  if (
    typeof authorization === "string" &&
    authorization.startsWith("Bearer ")
  ) {
    const headerToken = authorization.slice(7).trim();
    return headerToken || null;
  }

  return null;
}

/**
 * Attach the city-admin realtime channel to the existing HTTP server.
 *
 * A Clerk token is accepted only when the matching database profile is an
 * `admin` or `city_admin`. Regular users therefore cannot register even with a
 * valid session token. Authorised sockets join one room, and lightweight video
 * status events arrive over Redis from both the API and worker processes.
 */
export function attachRealtime(server: HttpServer): void {
  if (io) {
    return;
  }

  io = new Server(server, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = readToken(socket);

      if (!token) {
        next(new Error("City admin access required"));
        return;
      }

      const secretKey = process.env.CLERK_SECRET_KEY;

      if (!secretKey) {
        console.error("CLERK_SECRET_KEY is required for live updates.");
        next(new Error("Live updates are not configured"));
        return;
      }

      const payload = await verifyToken(token, { secretKey });
      const clerkId = payload?.sub;

      if (!clerkId) {
        next(new Error("City admin access required"));
        return;
      }

      const user = await UserService.getUserByClerkId(clerkId);

      if (
        !user ||
        (user.role !== SYSTEM_ROLES.ADMIN &&
          user.role !== SYSTEM_ROLES.CITY_ADMIN)
      ) {
        next(new Error("City admin access required"));
        return;
      }

      socket.data.userId = clerkId;
      socket.data.role = user.role;
      next();
    } catch (error) {
      console.error("Realtime authentication failed:", error);
      next(new Error("City admin access required"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(CITY_ADMIN_ROOM);
  });

  const subscriber = new Redis({
    host: env.redis.redis_host,
    port: Number(env.redis.redis_port),
    maxRetriesPerRequest: null,
  });

  subscriber.on("error", (error: Error) => {
    console.error("Realtime Redis subscriber error:", error.message);
  });

  subscriber.on("message", (channel: string, message: string) => {
    if (channel !== REALTIME_CHANNEL) {
      return;
    }

    try {
      const event = JSON.parse(message) as RealtimeVideoEvent;

      if (!event?.videoId || !event?.status) {
        return;
      }

      io?.to(CITY_ADMIN_ROOM).emit(VIDEO_UPDATED_EVENT, event);
    } catch (error) {
      console.error("Failed to read realtime video update:", error);
    }
  });

  void subscriber.subscribe(REALTIME_CHANNEL).catch((error: unknown) => {
    console.error("Failed to subscribe to realtime updates:", error);
  });
}
