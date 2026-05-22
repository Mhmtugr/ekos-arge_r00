// Path: server.ts
import express from "express";
import 'express-async-errors'; // to catch async errors in error handler
import path from "path";
import { createServer as createViteServer } from "vite";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import cookieParser from "cookie-parser";
import { contextMiddleware } from "./server/middleware/context.js";
import { errorHandler } from "./server/middleware/errorHandler.js";
import { authRouter } from "./server/routes/authRoutes.js";
import { setupSocketIO } from "./server/socket.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security & Parsing Middlewares
  app.use(helmet({
    contentSecurityPolicy: false, // Turn off CSP for Vite development to work smoothly
    crossOriginEmbedderPolicy: false,
  }));
  
  app.use(cors({
    origin: '*', // You can restrict this in production
    credentials: true,
  }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each IP to 1000 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(hpp());
  app.use(cookieParser());
  
  // Context for Audit Logging
  app.use(contextMiddleware);

  // API routes FIRST
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRouter);
  app.use("/api/users", (await import('./server/routes/userRoutes.js')).userRouter);
  app.use("/api/projects", (await import('./server/routes/projectRoutes.js')).projectRouter);
  app.use("/api/phases", (await import('./server/routes/phaseRoutes.js')).phaseRouter);
  app.use("/api/tests", (await import('./server/routes/testRoutes.js')).testRouter);
  app.use("/api/audit-logs", (await import('./server/routes/auditRoutes.js')).auditRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global Error Handler
  app.use(errorHandler);

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  setupSocketIO(server as any);
}

startServer();
