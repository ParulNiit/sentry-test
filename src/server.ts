import "./instrument.js"; // Must be first import
import * as Sentry from "@sentry/node";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3099;

// CORS for Vite dev server
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  })
);

// Serve built client files in production
const clientDist = path.join(__dirname, "../client/dist");
app.use(express.static(clientDist));

// --- API Routes ---

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Sentry POC running" });
});

// Debug: verify Sentry is initialized
app.get("/api/debug-sentry", async (_req, res) => {
  const client = Sentry.getClient();
  const dsn = client?.getDsn();
  const eventId = Sentry.captureMessage("Debug check", "error");
  const flushed = await Sentry.flush(5000);
  res.json({
    dsnLoaded: !!dsn,
    dsnHost: dsn?.host || "NOT SET",
    eventId,
    flushed,
  });
});

// Test: Captured error (non-crashing)
app.get("/api/test-error", (_req, res) => {
  try {
    throw new Error("Test captured error from Sentry POC");
  } catch (err) {
    Sentry.captureException(err);
    res.json({ sent: true, type: "captureException" });
  }
});

// Test: Unhandled error (triggers Sentry error handler)
app.get("/api/test-unhandled", () => {
  throw new Error("Unhandled error from Sentry POC");
});

// Test: Custom message (sent as error level so it shows in default Sentry view)
app.get("/api/test-message", (_req, res) => {
  Sentry.captureMessage("Custom message from Sentry POC", "error");
  res.json({ sent: true, type: "captureMessage" });
});

// Test: Error with extra context
app.get("/api/test-context", (_req, res) => {
  Sentry.withScope((scope) => {
    scope.setTag("feature", "sentry-poc");
    scope.setUser({ id: "user-123", email: "test@example.com" });
    scope.setExtra("customData", {
      action: "testing",
      timestamp: new Date().toISOString(),
    });
    Sentry.captureException(new Error("Contextual error with rich metadata"));
  });
  res.json({ sent: true, type: "contextual message" });
});

// Sentry error handler — must be after all routes
Sentry.setupExpressErrorHandler(app);

// SPA fallback — serve index.html for non-API routes (production)
app.get("*", (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Sentry POC running on http://localhost:${PORT}`);
  console.log(`\nAPI endpoints:`);
  console.log(`  GET /api/test-error      — captured exception`);
  console.log(`  GET /api/test-unhandled  — unhandled exception`);
  console.log(`  GET /api/test-message    — custom message`);
  console.log(`  GET /api/test-context    — error with user/tag context`);
});
