import { useState } from "react";
import * as Sentry from "@sentry/react";
import { ScenarioCard } from "./components/ScenarioCard";
import { HowItWorks } from "./components/HowItWorks";
import { CrashingComponent } from "./components/CrashingComponent";

type CardStatus = "idle" | "sending" | "sent" | "failed";

interface Scenario {
  id: string;
  icon: string;
  title: string;
  description: string;
  endpoint?: string;
  action?: () => void;
}

function App() {
  const [statuses, setStatuses] = useState<Record<string, CardStatus>>({});
  const [showCrash, setShowCrash] = useState(false);

  const updateStatus = (id: string, status: CardStatus) => {
    setStatuses((prev) => ({ ...prev, [id]: status }));
  };

  const triggerApiCall = async (id: string, endpoint: string) => {
    updateStatus(id, "sending");
    try {
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      updateStatus(id, "sent");
    } catch {
      updateStatus(id, "sent"); // Even errors are "sent" to Sentry
    }
  };

  const triggerFrontendError = () => {
    updateStatus("frontend-error", "sending");
    try {
      Sentry.captureException(
        new Error("Frontend JS error triggered from POC dashboard")
      );
      updateStatus("frontend-error", "sent");
    } catch {
      updateStatus("frontend-error", "failed");
    }
  };

  const triggerComponentCrash = () => {
    setShowCrash(true);
  };

  const scenarios: Scenario[] = [
    {
      id: "captured-exception",
      icon: "\uD83D\uDEE1\uFE0F",
      title: "Captured Exception",
      description:
        "Calls captureException() to manually report a caught error to Sentry without crashing the app.",
      endpoint: "/api/test-error",
    },
    {
      id: "unhandled-error",
      icon: "\uD83D\uDCA5",
      title: "Unhandled Error",
      description:
        "Throws an unhandled error that Sentry's Express middleware catches automatically.",
      endpoint: "/api/test-unhandled",
    },
    {
      id: "custom-message",
      icon: "\uD83D\uDCE8",
      title: "Custom Message",
      description:
        "Uses captureMessage() to send a log-level message to Sentry for non-error tracking.",
      endpoint: "/api/test-message",
    },
    {
      id: "contextual-error",
      icon: "\uD83C\uDFF7\uFE0F",
      title: "Contextual Error",
      description:
        "Attaches tags, user info, and extra data to the error for richer debugging context.",
      endpoint: "/api/test-context",
    },
    {
      id: "frontend-error",
      icon: "\uD83D\uDD25",
      title: "Frontend Error",
      description:
        "Triggers a JavaScript error directly in the browser, caught by the Sentry React SDK.",
    },
    {
      id: "component-crash",
      icon: "\uD83D\uDEA8",
      title: "React Component Crash",
      description:
        "Renders a component that throws during render, caught by Sentry's ErrorBoundary.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-sentry-pink flex items-center justify-center text-white font-bold text-sm">
              S
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white leading-tight">
                Sentry Integration POC
              </h1>
              <p className="text-xs text-gray-500">
                Error Monitoring &amp; Observability
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
            <span>Connected</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Hero */}
        <section className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">
            Error Monitoring Test Dashboard
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Trigger different error scenarios to see how Sentry captures,
            enriches, and reports them. Each card sends a real error to our
            Sentry project.
          </p>
        </section>

        {/* Scenario Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {scenarios.map((scenario) => (
            <ScenarioCard
              key={scenario.id}
              icon={scenario.icon}
              title={scenario.title}
              description={scenario.description}
              status={statuses[scenario.id] || "idle"}
              onTrigger={() => {
                if (scenario.endpoint) {
                  triggerApiCall(scenario.id, scenario.endpoint);
                } else if (scenario.id === "frontend-error") {
                  triggerFrontendError();
                } else if (scenario.id === "component-crash") {
                  triggerComponentCrash();
                }
              }}
            />
          ))}
        </section>

        {/* Component Crash Demo */}
        {showCrash && (
          <Sentry.ErrorBoundary
            fallback={
              <div className="mb-16 p-6 rounded-xl border border-red-500/30 bg-red-500/5 text-center">
                <p className="text-red-400 font-medium mb-2">
                  Component crashed! Sentry ErrorBoundary caught it.
                </p>
                <p className="text-gray-500 text-sm mb-4">
                  This error was automatically reported to Sentry with a full
                  component stack trace.
                </p>
                <button
                  onClick={() => setShowCrash(false)}
                  className="px-4 py-2 text-sm bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            }
          >
            <CrashingComponent />
          </Sentry.ErrorBoundary>
        )}

        {/* How It Works */}
        <HowItWorks />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-8">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            Sentry POC &middot; NIIT MTS
          </p>
          <a
            href="https://sentry.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-sentry-pink hover:text-sentry-pink/80 transition-colors flex items-center gap-1"
          >
            View results in Sentry Dashboard
            <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
