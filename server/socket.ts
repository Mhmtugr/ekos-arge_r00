// Path: server/socket.ts
import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { config } from "./config.js";
import { prisma } from "./prisma.js";

// In-memory cache for online users and active editors
export const onlineUsers = new Map<string, { id: string; email: string; name: string }>();
export const activeEditors = new Map<string, Map<string, { id: string; name: string }>>();

export function setupSocketIO(server: HttpServer) {
  const io = new Server(server, {
    cors: {
      origin: "*", 
      credentials: true,
    },
  });

  // Authentication middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      let token = "";
      
      // Try to parse from handshake auth payload first (most reliable)
      if (socket.handshake.auth?.token) {
        token = socket.handshake.auth.token;
      }
      
      // Fallback to parse token from cookies
      if (!token && socket.request.headers.cookie) {
        const cookies = socket.request.headers.cookie.split(";").map(c => c.trim());
        const tokenCookie = cookies.find(c => c.startsWith("token="));
        if (tokenCookie) {
          token = tokenCookie.split("=")[1];
        }
      }

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const decoded = jwt.verify(token, config.jwtSecret) as any;
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: { id: true, email: true, name: true, role: true },
      });

      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      (socket as any).user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const user = (socket as any).user;
    
    // Add to online users
    onlineUsers.set(socket.id, user);
    
    // Deduplicate online users based on user.id to show unique people
    const uniqueOnlineUsers = Array.from(
      new Map(Array.from(onlineUsers.values()).map(u => [u.id, u])).values()
    );
    
    io.emit("onlineUsers", uniqueOnlineUsers);

    socket.on("joinEditing", ({ recordType, recordId }) => {
      if (!recordType || !recordId) return;
      
      const roomKey = `${recordType}:${recordId}`;
      socket.join(roomKey);
      
      if (!activeEditors.has(roomKey)) {
        activeEditors.set(roomKey, new Map());
      }
      activeEditors.get(roomKey)!.set(socket.id, user);
      
      // Emit to room who is editing this specific record
      const uniqueEditors = Array.from(
        new Map(Array.from(activeEditors.get(roomKey)!.values()).map(u => [u.id, u])).values()
      );
      
      io.to(roomKey).emit("activeEditors", {
        recordType,
        recordId,
        editors: uniqueEditors
      });
    });

    socket.on("leaveEditing", ({ recordType, recordId }) => {
      if (!recordType || !recordId) return;
      
      const roomKey = `${recordType}:${recordId}`;
      socket.leave(roomKey);
      
      if (activeEditors.has(roomKey)) {
        activeEditors.get(roomKey)!.delete(socket.id);
        
        const uniqueEditors = Array.from(
          new Map(Array.from(activeEditors.get(roomKey)!.values()).map(u => [u.id, u])).values()
        );
        
        io.to(roomKey).emit("activeEditors", {
          recordType,
          recordId,
          editors: uniqueEditors
        });
      }
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(socket.id);
      
      const uniqueOnlineUsers = Array.from(
        new Map(Array.from(onlineUsers.values()).map(u => [u.id, u])).values()
      );
      io.emit("onlineUsers", uniqueOnlineUsers);
      
      for (const [roomKey, editorsMap] of activeEditors.entries()) {
        if (editorsMap.has(socket.id)) {
          editorsMap.delete(socket.id);
          
          const uniqueEditors = Array.from(
            new Map(Array.from(editorsMap.values()).map(u => [u.id, u])).values()
          );
          
          const [recordType, recordId] = roomKey.split(":");
          io.to(roomKey).emit("activeEditors", {
            recordType,
            recordId,
            editors: uniqueEditors
          });
        }
      }
    });
  });
}
