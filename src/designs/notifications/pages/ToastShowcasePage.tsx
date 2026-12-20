import { useRef, useState } from "react";
import { Bell, X } from "lucide-react";
import { Toast } from "../../../design-system/components/Toast";
import type { ToastTone, ToastAppearance } from "../../../design-system/components/Toast";
import "./toast-showcase.css";

const examples: Record<
  ToastTone,
  {
    title: string;
    description: string;
    label: string;
    duration?: number;
    progress?: number;
    actionLabel?: string;
  }
> = {
  success: {
    label: "Success",
    title: "Resume saved successfully",
    description: "Your latest changes have been saved.",
    duration: 4000,
    progress: 72,
  },
  error: {
    label: "Error",
    title: "Unable to save changes",
    description: "Something went wrong. Please try again.",
    actionLabel: "Try again",
  },
  info: {
    label: "Information",
    title: "New templates available",
    description: "Discover the latest resume designs.",
    duration: 5000,
    progress: 85,
  },
  warning: {
    label: "Warning",
    title: "Your profile is incomplete",
    description: "Add your professional experience to continue.",
    actionLabel: "Complete profile",
    duration: 8000,
    progress: 55,
  },
};

const tones: ToastTone[] = ["success", "error", "info", "warning"];
type DemoToast = { id: number; tone: ToastTone };

export function ToastShowcasePage() {
  return <ToastShowcase appearance="light" />;
}

export function DarkToastShowcasePage() {
  return <ToastShowcase appearance="dark" />;
}

function ToastShowcase({ appearance }: { appearance: ToastAppearance }) {
  const sequence = useRef(0);
  const [active, setActive] = useState<DemoToast[]>([]);

  function show(tone: ToastTone) {
    const id = ++sequence.current;
    setActive((previous) => [...previous.slice(-2), { id, tone }]);
  }

  function dismiss(id: number) {
    setActive((previous) => previous.filter((item) => item.id !== id));
  }

  function handleDemoAction(id: number) {
    dismiss(id);
    show("success");
  }

  return (
    <section className="rk-toast-showcase" data-appearance={appearance}>
      <header className="rk-toast-showcase-heading">
        <div>
          <h1 className="type-primary-h1">Toast notifications</h1>
          <p>Preview the four semantic variants and test their dismissal behavior.</p>
        </div>
      </header>
      <div className="rk-toast-showcase-grid">
        {tones.map((tone) => {
          const example = examples[tone];
          return (
            <section className="rk-toast-sample" key={tone}>
              <div className="rk-toast-sample-header">
                <h2 className="type-secondary-h2">{example.label}</h2>
                <button type="button" className="rk-toast-trigger" onClick={() => show(tone)}>
                  <Bell size={14} aria-hidden="true" /> Show toast
                </button>
              </div>
              <div className="rk-toast-preview">
                <Toast
                  appearance={appearance}
                  tone={tone}
                  title={example.title}
                  description={example.description}
                  designId={"toast-" + tone}
                  previewProgress={example.progress}
                  action={
                    example.actionLabel
                      ? { label: example.actionLabel, onClick: () => {} }
                      : undefined
                  }
                />
              </div>
            </section>
          );
        })}
      </div>
      <div className="rk-toast-showcase-footer">
        <p>
          Timed toasts pause on hover or keyboard focus. Error notifications stay until dismissed.
          Preview actions are simulated.
        </p>
        <button
          className="rk-toast-trigger"
          type="button"
          onClick={() => setActive([])}
          disabled={!active.length}
        >
          <X size={14} aria-hidden="true" /> Clear all
        </button>
      </div>
      <div className="rk-toast-viewport" aria-label="Live notification preview">
        {active.map(({ id, tone }) => {
          const example = examples[tone];
          return (
            <Toast
              key={id}
              appearance={appearance}
              tone={tone}
              title={example.title}
              description={example.description}
              duration={example.duration}
              designId={"live-toast-" + id}
              onDismiss={() => dismiss(id)}
              action={
                example.actionLabel
                  ? { label: example.actionLabel, onClick: () => handleDemoAction(id) }
                  : undefined
              }
            />
          );
        })}
      </div>
    </section>
  );
}
