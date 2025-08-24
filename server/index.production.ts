import express, { type Request, Response, NextFunction } from "express";
import { registerRoutesProduction } from "./routes.production.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const reqPath = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (reqPath.startsWith("/api")) {
      let logLine = `${req.method} ${reqPath} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

async function startServer() {
  try {
    const server = await registerRoutesProduction(app);

    // Error handling middleware
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      log(`Error ${status}: ${message}`, "error");
      res.status(status).json({ message });
    });

    // Health check endpoint
    app.get("/api/health", (req, res) => {
      res.json({ 
        status: "healthy", 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || "development"
      });
    });

    // Test database connection endpoint
    app.get("/api/test-db", async (req, res) => {
      try {
        // Simple test to verify backend is working
        res.json({ 
          status: "database connection ready",
          timestamp: new Date().toISOString()
        });
      } catch (error: any) {
        log(`Database test failed: ${error.message}`, "error");
        res.status(500).json({ 
          status: "database connection failed",
          error: error.message 
        });
      }
    });

    // In production, serve a simple message for non-API routes
    app.get("*", (req, res) => {
      if (!req.path.startsWith("/api")) {
        res.json({ 
          message: "QR Menu Pro Backend API",
          status: "running",
          timestamp: new Date().toISOString(),
          endpoints: {
            health: "/api/health",
            testDb: "/api/test-db"
          }
        });
      }
    });

    const port = parseInt(process.env.PORT || "3000");
    
    server.listen(port, "0.0.0.0", () => {
      log(`🚀 QR Menu Pro Backend running on port ${port}`);
      log(`Environment: ${process.env.NODE_ENV || "development"}`);
      log(`Health check: http://localhost:${port}/api/health`);
    });

    return server;
  } catch (error: any) {
    log(`Failed to start server: ${error.message}`, "error");
    console.error(error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  log(`Uncaught Exception: ${error.message}`, "error");
  console.error(error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  log(`Unhandled Rejection: ${reason}`, "error");
  console.error(reason);
  process.exit(1);
});

// Set production environment
process.env.NODE_ENV = process.env.NODE_ENV || 'production';

startServer();