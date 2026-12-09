import type { Server as HttpServer } from "node:http";
import { verifyToken } from "@clerk/backend";
import { Server } from "socket.io";

import { SYSTEM_ROLES } from "../../core/constants/roles.constant.js";
import { UserService } from "../user/user.service.js";
import {
  markRealtimeAttached,
  markRealtimeDetached,
  subscribeToVideoUpdates,
} from "./realtime.bus.js";
import { CITY_ADMIN_ROOM, VIDEO_UPDATED_EVENT } from "./realtime.types.js";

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
 * status events fan out through the in-process event bus. Socket.IO uses its
 * default in-memory adapter; set `INTERNAL_API_SECRET` when the worker runs on
 * another host/container.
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

  const unsubscribe = subscribeToVideoUpdates((event) => {
    io?.to(CITY_ADMIN_ROOM).emit(VIDEO_UPDATED_EVENT, event);
  });

  markRealtimeAttached();

  server.once("close", () => {
    unsubscribe();
    markRealtimeDetached();
    io = null;
  });
}
