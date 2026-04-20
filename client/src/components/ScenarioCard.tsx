interface ScenarioCardProps {
  icon: string;
  title: string;
  description: string;
  status: "idle" | "sending" | "sent" | "failed";
  onTrigger: () => void;
}

export function ScenarioCard({
  icon,
  title,
  description,
  status,
  onTrigger,
}: ScenarioCardProps) {
  return (
    <div className="scenario-card rounded-xl border border-gray-800 bg-gray-900/50 p-6 flex flex-col">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="text-white font-semibold text-lg mb-1">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed mb-5 flex-1">
        {description}
      </p>

      <div className="flex items-center justify-between">
        <button
          onClick={onTrigger}
          disabled={status === "sending"}
          className="btn-trigger px-4 py-2 text-sm font-medium rounded-lg bg-sentry-pink text-white hover:bg-sentry-pink/90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {status === "sending" ? "Sending..." : "Trigger"}
        </button>

        <StatusBadge status={status} />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: ScenarioCardProps["status"] }) {
  switch (status) {
    case "idle":
      return (
        <span className="text-xs text-gray-600 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-gray-700" />
          Ready
        </span>
      );
    case "sending":
      return (
        <span className="text-xs text-yellow-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse-dot" />
          Sending
        </span>
      );
    case "sent":
      return (
        <span className="text-xs text-green-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400" />
          Sent to Sentry
        </span>
      );
    case "failed":
      return (
        <span className="text-xs text-red-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-400" />
          Failed
        </span>
      );
  }
}
