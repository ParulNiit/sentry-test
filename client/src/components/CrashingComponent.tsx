/**
 * A component that deliberately throws during render.
 * Used to demonstrate Sentry's ErrorBoundary catching React component crashes.
 */
export function CrashingComponent(): never {
  throw new Error(
    "React component crash! This error is caught by Sentry ErrorBoundary."
  );
}
