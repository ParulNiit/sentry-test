import "dotenv/config";
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.SENTRY_ENVIRONMENT || "development",
  tracesSampleRate: 1.0, // 100% for POC — lower in production
  profilesSampleRate: 1.0,
});

export default Sentry;
