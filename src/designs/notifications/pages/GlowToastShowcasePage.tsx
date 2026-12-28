import { useState } from "react";
import { Bell } from "lucide-react";
import { GlowToast } from "../../../design-system/components/GlowToast";
import type { GlowToastProps } from "../../../design-system/components/GlowToast";
import "./glow-toast-showcase.css";

const samples: { heading: string; props: GlowToastProps }[] = [
  {
    heading: "Success",
    props: {
      tone: "success",
      title: "Resume saved successfully",
      description: "Your latest changes have been saved.",
      actions: [{ label: "View resume" }],
    },
  },
  {
    heading: "Error",
    props: {
      tone: "error",
      title: "Unable to save changes",
      description: "Something went wrong. Please try again.",
      actions: [{ label: "Try again" }, { label: "Dismiss", quiet: true }],
    },
  },
  {
    heading: "Information",
    props: {
      tone: "info",
      title: "New templates available",
      description: "Discover the latest resume designs.",
      actions: [{ label: "Browse templates" }],
    },
  },
  {
    heading: "Warning",
    props: {
      tone: "warning",
      title: "Your profile is incomplete",
      description: "Add your professional experience to continue.",
      actions: [{ label: "Complete profile" }],
    },
  },
];

function Sample({ heading, props }: { heading: string; props: GlowToastProps }) {
  const [run, setRun] = useState<number | null>(0);
  return (
    <section className="glow-toast-demo-card">
      <div className="glow-toast-demo-head">
        <h2>{heading}</h2>
        <button
          type="button"
          className="glow-toast-demo-trigger"
          onClick={() => setRun((r) => (r ?? 0) + 1)}
        >
          <Bell size={16} aria-hidden="true" />
          Show toast
        </button>
      </div>
      <div className="glow-toast-demo-slot">
        {run !== null && (
          <GlowToast
            key={run}
            {...props}
            designId={"toast-" + (props.tone ?? "success")}
            onClose={() => setRun(null)}
          />
        )}
      </div>
    </section>
  );
}

export function GlowToastShowcasePage() {
  return (
    <main className="glow-toast-demo">
      <div className="glow-toast-demo-grid">
        {samples.map((sample) => (
          <Sample key={sample.heading} {...sample} />
        ))}
      </div>
    </main>
  );
}
