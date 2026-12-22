import { useState } from "react";
import { Link } from "react-router";
import {
  Bell,
  Check,
  ChevronDown,
  Clock3,
  Mail,
  Plus,
  Video,
  ClipboardList,
  MessageSquare,
} from "lucide-react";
import { ActionGroup } from "../../../design-system/components/ActionGroup";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { formatDate, localDate } from "../application-data";
import type { DetailEntry, JobApplication } from "../application.types";
import { sampleEntries } from "./CompactDetail";
import "./application-reminders.css";

type Urgency = "Overdue" | "Today" | "Upcoming";
export type Reminder = {
  job: JobApplication;
  entry: DetailEntry;
  legacy?: boolean;
};
export type ReminderDraft = { jobId?: string; entry?: DetailEntry };
type Update = (
  jobId: string,
  patch: Partial<JobApplication>,
  message: string,
) => void;

export function applicationReminders(job: JobApplication): Reminder[] {
  if (["rejected", "withdrawn", "accepted"].includes(job.status)) return [];
  const rows: Reminder[] = (job.entries ?? [])
    .filter((e) => e.kind === "reminder" && !!e.at)
    .map((entry) => ({ job, entry }));
  if (job.followUp)
    rows.push({
      job,
      entry: {
        id: "followup",
        kind: "reminder",
        title: "Follow up with recruiter",
        body: "",
        at: job.followUp,
      },
      legacy: true,
    });
  return rows.sort((a, b) => a.entry.at.localeCompare(b.entry.at));
}

function category(at: string): Urgency {
  const date = at.slice(0, 10),
    today = localDate();
  return date < today ||
    (date === today && at.includes("T") && new Date(at).getTime() < Date.now())
    ? "Overdue"
    : date === today
      ? "Today"
      : "Upcoming";
}
function timing(at: string) {
  const date = new Date(at.length === 10 ? at + "T00:00:00" : at);
  const time = at.includes("T")
    ? date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    : "";
  const label = category(at);
  return label === "Upcoming"
    ? formatDate(at) + (time ? " · " + time : "")
    : label + (time ? " · " + time : "");
}
function ReminderIcon({ title }: { title: string }) {
  const text = title.toLowerCase();
  const Icon = text.includes("practice")
    ? MessageSquare
    : text.includes("interview")
      ? Video
      : text.includes("assessment")
        ? ClipboardList
        : text.includes("follow")
          ? Mail
          : Bell;
  return <Icon size={15} />;
}
export function NextAction({
  job,
  onAdd,
  link,
}: {
  job: JobApplication;
  onAdd: () => void;
  link: string;
}) {
  const entries = applicationReminders(job),
    first = entries[0];
  if (!first)
    return ["rejected", "withdrawn", "accepted"].includes(job.status) ? (
      <span className="ja-muted">—</span>
    ) : (
      <button className="jr-add" onClick={onAdd}>
        <Plus size={13} /> Set reminder
      </button>
    );
  return (
    <Link
      className="jr-next-action"
      data-tone={category(first.entry.at)}
      to={link}
      title={first.entry.title}
    >
      <strong>
        <ReminderIcon title={first.entry.title} />
        <span>{first.entry.title}</span>
      </strong>
      <small>
        {timing(first.entry.at)}
        {entries.length > 1 ? " · +" + (entries.length - 1) : ""}
      </small>
    </Link>
  );
}

export function ReminderPanel({
  items,
  link,
  onEdit,
  onAdd,
  update,
}: {
  items: JobApplication[];
  link: (jobId: string) => string;
  onEdit: (reminder: Reminder) => void;
  onAdd: () => void;
  update: Update;
}) {
  const [expanded, setExpanded] = useState(false),
    [filter, setFilter] = useState<Urgency | null>(null);
  const reminders = items
    .flatMap(applicationReminders)
    .sort((a, b) => a.entry.at.localeCompare(b.entry.at));
  const counts = (["Overdue", "Today", "Upcoming"] as const).map((tone) => ({
    tone,
    count: reminders.filter((r) => category(r.entry.at) === tone).length,
  }));
  if (!reminders.length) return null;
  const single = reminders.length === 1;
  const next = single
    ? reminders[0]
    : reminders.find((r) => category(r.entry.at) !== "Overdue");
  const visible = reminders.filter(
    (r) => single || !filter || category(r.entry.at) === filter,
  );
  function clearReminder(r: Reminder, deleting = false) {
    if (deleting && !window.confirm("Delete this reminder?")) return;
    update(
      r.job.id,
      r.legacy
        ? { followUp: "" }
        : { entries: (r.job.entries ?? []).filter((e) => e.id !== r.entry.id) },
      deleting ? "Reminder removed." : "Reminder completed.",
    );
  }
  return (
    <section className="jr-panel" data-design-id="application-reminder-agenda">
      <div className="jr-head" data-single={single}>
        <div className="jr-heading">
          <span className="jr-bell">
            <Bell size={22} />
          </span>
          <div>
            <h2>
              Reminders <span>{reminders.length}</span>
            </h2>
            <p>Follow-ups &amp; interview schedule</p>
          </div>
        </div>
        <div className="jr-separator" />
        {!single && (
          <div className="jr-chips">
            {counts.map(({ tone, count }) => (
              <button
                type="button"
                key={tone}
                className="jr-chip"
                data-tone={tone}
                aria-pressed={expanded && filter === tone}
                onClick={() => {
                  setExpanded(true);
                  setFilter(expanded && filter === tone ? null : tone);
                }}
              >
                <i />
                {tone}
                <b>{count}</b>
              </button>
            ))}
          </div>
        )}
        {next && (
          <div className="jr-nearest">
            <small>
              <Clock3 size={13} /> {!single && "Next · "}
              {timing(next.entry.at)}
            </small>
            <strong title={next.entry.title + " · " + next.job.company}>
              {next.entry.title} · {next.job.company}
            </strong>
          </div>
        )}
        <button
          className="jr-expand"
          type="button"
          aria-expanded={expanded}
          onClick={() => {
            setExpanded(!expanded);
            setFilter(null);
          }}
        >
          {expanded ? "Hide reminders" : "View reminders"}{" "}
          <ChevronDown size={15} />
        </button>
      </div>
      {expanded && (
        <div className="jr-details">
          <div className="jr-schedule">
            {visible.length ? (
              visible.map((r) => {
                const { job, entry } = r,
                  date = new Date(
                    entry.at.length === 10 ? entry.at + "T00:00:00" : entry.at,
                  );
                return (
                  <article
                    className="jr-event"
                    data-tone={category(entry.at)}
                    key={job.id + ":" + entry.id}
                  >
                    <div className="jr-day">
                      <span>
                        {date.toLocaleDateString("en-GB", { month: "short" })}
                      </span>
                      <b>{date.getDate()}</b>
                    </div>
                    <div className="jr-event-title">
                      <strong>
                        <ReminderIcon title={entry.title} />
                        {entry.title}
                      </strong>
                      {entry.body && <p>{entry.body}</p>}
                    </div>
                    <Link className="jr-company" to={link(job.id)}>
                      <span className="jr-avatar">
                        {job.company
                          .split(" ")
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((s) => s[0])
                          .join("")}
                      </span>
                      <div>
                        <strong>{job.company}</strong>
                        <p>{job.title}</p>
                      </div>
                    </Link>
                    <div className="jr-timing">
                      <strong>
                        <Clock3 size={13} />
                        {category(entry.at) === "Upcoming"
                          ? formatDate(entry.at)
                          : category(entry.at)}
                      </strong>
                      <p>
                        {entry.at.includes("T")
                          ? date.toLocaleTimeString("en-IN", {
                              hour: "numeric",
                              minute: "2-digit",
                            })
                          : "All day"}
                      </p>
                    </div>
                    <div className="jr-actions">
                      <button
                        type="button"
                        className="jr-done"
                        title="Mark complete"
                        aria-label={"Complete " + entry.title}
                        onClick={() => clearReminder(r)}
                      >
                        <Check size={16} />
                      </button>
                      <ActionGroup
                        label={entry.title + " at " + job.company}
                        onEdit={() => onEdit(r)}
                        actions={[
                          {
                            label: "Mark complete",
                            onSelect: () => clearReminder(r),
                          },
                          { label: "Reschedule", onSelect: () => onEdit(r) },
                          {
                            label: "Delete reminder",
                            destructive: true,
                            onSelect: () => clearReminder(r, true),
                          },
                        ]}
                      />
                    </div>
                  </article>
                );
              })
            ) : (
              <p className="jr-empty">No reminders in this category.</p>
            )}
          </div>
          <footer>
            <span>
              {filter
                ? "Showing " + visible.length + " of " + reminders.length
                : reminders.length + " pending reminders"}
            </span>
            <button className="jr-add" onClick={onAdd}>
              <Plus size={14} /> Add reminder
            </button>
          </footer>
        </div>
      )}
    </section>
  );
}

export function ReminderEditor({
  items,
  draft,
  close,
  update,
}: {
  items: JobApplication[];
  draft: ReminderDraft;
  close: () => void;
  update: Update;
}) {
  const existing = draft.entry;
  const active = items.filter(
    (job) => !["rejected", "withdrawn", "accepted"].includes(job.status),
  );
  const [jobId, setJobId] = useState(draft.jobId ?? active[0]?.id ?? "");
  const [title, setTitle] = useState(
    existing?.title ?? "Follow up with recruiter",
  );
  const [at, setAt] = useState(existing?.at ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const job = items.find((j) => j.id === jobId);
  return (
    <FormDialog
      title={existing ? "Edit reminder" : "Add reminder"}
      submitLabel="Save reminder"
      submitDisabled={!job || !title.trim() || !at}
      onCancel={close}
      onSubmit={() => {
        if (!job || !title.trim() || !at) return;
        const entry: DetailEntry = {
          id: existing?.id ?? crypto.randomUUID(),
          kind: "reminder",
          title: title.trim(),
          at,
          body: body.trim(),
        };
        update(
          jobId,
          {
            entries: [
              entry,
              ...(job.entries ?? sampleEntries(job)).filter(
                (e) => e.id !== entry.id,
              ),
            ],
          },
          "Reminder saved.",
        );
        close();
      }}
    >
      <div className="jr-form">
        <label>
          Application
          <select
            value={jobId}
            disabled={!!draft.jobId}
            onChange={(e) => setJobId(e.target.value)}
          >
            {(draft.jobId
              ? items.filter((j) => j.id === draft.jobId)
              : active
            ).map((j) => (
              <option key={j.id} value={j.id}>
                {j.company} · {j.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Reminder
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            list="jr-suggestions"
          />
          <datalist id="jr-suggestions">
            {[
              "Follow up with recruiter",
              "Technical interview",
              "Complete assessment",
              "Interview practice",
            ].map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </label>
        <label>
          Date and time
          <input
            type="datetime-local"
            value={at}
            onChange={(e) => setAt(e.target.value)}
          />
        </label>
        <label>
          Notes
          <textarea
            value={body}
            rows={3}
            onChange={(e) => setBody(e.target.value)}
          />
        </label>
      </div>
    </FormDialog>
  );
}
