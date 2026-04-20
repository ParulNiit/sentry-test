const steps = [
  {
    number: "1",
    title: "Your App",
    description: "An error occurs in your frontend or backend code.",
    color: "bg-blue-500",
  },
  {
    number: "2",
    title: "Sentry SDK",
    description:
      "The SDK captures the error, stack trace, breadcrumbs, and context.",
    color: "bg-sentry-pink",
  },
  {
    number: "3",
    title: "Sentry Cloud",
    description:
      "Events are transmitted to Sentry's ingestion pipeline for processing.",
    color: "bg-purple-500",
  },
  {
    number: "4",
    title: "Dashboard",
    description:
      "View errors, trends, and alerts in the Sentry web dashboard.",
    color: "bg-sentry-green",
  },
];

export function HowItWorks() {
  return (
    <section className="mb-12">
      <h3 className="text-xl font-semibold text-white mb-6 text-center">
        How It Works
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((step) => (
          <div
            key={step.number}
            className="relative rounded-xl border border-gray-800 bg-gray-900/30 p-5"
          >
            <div
              className={`w-8 h-8 rounded-full ${step.color} flex items-center justify-center text-white text-sm font-bold mb-3`}
            >
              {step.number}
            </div>
            <h4 className="text-white font-medium mb-1">{step.title}</h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              {step.description}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-4 text-center">
        <p className="text-gray-600 text-xs">
          App &rarr; SDK &rarr; Sentry Cloud &rarr; Dashboard &middot; Average
          latency under 200ms
        </p>
      </div>
    </section>
  );
}
