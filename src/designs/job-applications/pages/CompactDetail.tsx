import { ActionGroup } from "../../../design-system/components/ActionGroup";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Bell,
  Files,
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  History,
  Mail,
  NotebookPen,
  Phone,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { studioBuilderPath } from "../../resume-studio/resume-store";
import {
  formatDate,
  localDate,
  statusLabels,
  validWebUrl,
  validContactPhone,
} from "../application-data";
import type {
  DetailEntry,
  JobApplication,
  SubmittedFile,
} from "../application.types";
import type { Modal } from "./JobApplicationsPage";
import { MatchInsights } from "./MatchInsights";
import "./compact-detail.css";

type Props = {
  job: JobApplication;
  profile?: { id: string; name: string };
  open: (modal: Modal) => void;
  notify: (text: string) => void;
  update: (patch: Partial<JobApplication>, message: string) => void;
  back: string;
  avatar: ReactNode;
  status: ReactNode;
};

function Documents({ job, profile, open, update, notify }: Props) {
  const [preview, setPreview] = useState<SubmittedFile>();
  function attach(kind: "Resume" | "Cover letter", file?: File) {
    if (!file) return;
    if (file.type !== "application/pdf" || file.size > 1500000)
      return notify("Choose a PDF up to 1.5 MB.");
    const reader = new FileReader();
    reader.onerror = () => notify("Unable to read the PDF.");
    reader.onload = () =>
      update(
        {
          documents: {
            ...job.documents,
            [kind]: {
              name: file.name,
              data: String(reader.result),
              date: localDate(),
              size: file.size,
            },
          },
        },
        kind + " attached.",
      );
    reader.readAsDataURL(file);
  }
  return (
    <section className="ji-card ji-docs">
      <header>
        <h2>
          <i>
            <Files />
          </i>
          Documents used
        </h2>
        <button
          onClick={() =>
            open({ kind: "resume", id: job.id, profileId: job.resumeProfileId })
          }
        >
          Manage resume
        </button>
      </header>
      <div className="ji-files">
        {(["Resume", "Cover letter"] as const).map((kind) => {
          const file = job.documents?.[kind],
            linked = kind === "Resume" && profile;
          return (
            <article key={kind}>
              <FileText />
              <div>
                <h3>{kind}</h3>
                {file ? (
                  <>
                    <p>{file.name}</p>
                    <small>
                      {Math.ceil(file.size / 1024)} KB · {formatDate(file.date)}
                    </small>
                    <div className="ji-line">
                      <button onClick={() => setPreview(file)}>Preview</button>
                      <a
                        download={file.name}
                        href={file.data}
                        aria-label={"Download " + kind}
                      >
                        <Download />
                      </a>
                      <button
                        aria-label={"Remove " + kind}
                        onClick={() =>
                          update(
                            {
                              documents: {
                                ...job.documents,
                                [kind]: undefined,
                              },
                            },
                            kind + " detached.",
                          )
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </>
                ) : linked ? (
                  <>
                    <p>{linked.name}</p>
                    <Link to={studioBuilderPath(linked.id)}>
                      Open resume <ExternalLink />
                    </Link>
                  </>
                ) : (
                  <p>No file attached</p>
                )}
                <label className="ji-upload">
                  {file ? "Replace PDF" : "Attach PDF"}
                  <input
                    type="file"
                    aria-label={"Attach " + kind}
                    accept="application/pdf"
                    onChange={(e) => {
                      attach(kind, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </article>
          );
        })}
      </div>
      {preview && (
        <FormDialog
          title={preview.name}
          submitLabel="Close"
          onSubmit={() => setPreview(undefined)}
          onCancel={() => setPreview(undefined)}
        >
          <iframe
            title={preview.name}
            src={preview.data}
            style={{ width: "100%", height: "55vh" }}
          />
        </FormDialog>
      )}
    </section>
  );
}

const names = {
  note: "note",
  activity: "activity",
  contact: "contact",
  reminder: "reminder",
};
function EntryDialog({
  entry,
  save,
  close,
}: {
  entry: DetailEntry;
  save: (item: DetailEntry) => void;
  close: () => void;
}) {
  const [draft, set] = useState(entry);
  const { kind, title, body, at, email, phone, url } = draft;
  const contact = kind === "contact",
    timed = kind === "activity" || kind === "reminder";
  const invalid = !!(
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    (phone && !validContactPhone(phone)) ||
    (url && !validWebUrl(url))
  );
  return (
    <FormDialog
      title={(entry.id ? "Edit " : "Add ") + names[kind]}
      submitLabel="Save"
      submitDisabled={
        invalid ||
        (!title.trim() && kind !== "note") ||
        (kind === "note" && !body.trim()) ||
        (timed && !at)
      }
      onSubmit={() =>
        save({
          ...draft,
          title: title.trim(),
          id: entry.id || crypto.randomUUID(),
        })
      }
      onCancel={close}
    >
      <div className="ji-form">
        <label>
          {contact ? "Name" : kind === "note" ? "Title (optional)" : "Title"}
          <input
            value={title}
            onChange={(e) => set({ ...draft, title: e.target.value })}
          />
        </label>
        {timed && (
          <label>
            Date and time
            <input
              type="datetime-local"
              value={at}
              onChange={(e) => set({ ...draft, at: e.target.value })}
            />
          </label>
        )}
        <label>
          {contact ? "Designation" : "Notes"}
          <textarea
            rows={contact ? 1 : 4}
            value={body}
            onChange={(e) => set({ ...draft, body: e.target.value })}
          />
        </label>
        {contact && (
          <>
            {(["email", "phone", "url"] as const).map((key, i) => (
              <label key={key}>
                {["Email", "Phone", "LinkedIn URL"][i]}
                <input
                  value={draft[key] ?? ""}
                  onChange={(e) =>
                    set({ ...draft, [key]: e.target.value.trim() })
                  }
                />
              </label>
            ))}
            {invalid && <p>Check the email, phone number and website URL.</p>}
          </>
        )}
      </div>
    </FormDialog>
  );
}

function now() {
  const date = new Date();
  return localDate(date) + "T" + date.toTimeString().slice(0, 5);
}
function stamp(at: string) {
  return (
    formatDate(at) +
    (at.includes("T")
      ? " · " +
        new Date(at).toLocaleTimeString("en-IN", {
          hour: "numeric",
          minute: "2-digit",
        })
      : "")
  );
}

export function sampleEntries(job: JobApplication): DetailEntry[] {
  if (job.id !== "sample-1") return [];
  return [
    {
      id: "demo-note",
      kind: "note",
      title: "Technical interview preparation",
      body: "Prepare an example of improving page load time and explain the accessibility checks used for the component library.",
      at: job.appliedDate + "T14:00",
    },
    {
      id: "demo-call",
      kind: "activity",
      title: "Recruiter screening",
      body: "Discussed availability and team responsibilities.",
      at: job.appliedDate + "T15:00",
    },
    {
      id: "demo-manager",
      kind: "contact",
      title: "Jordan M.",
      body: "Engineering manager",
      email: "jordan@northstar.example",
      at: job.appliedDate,
    },
  ];
}

export function CompactDetail(props: Props) {
  const { job, avatar, status, back, open, notify, update } = props;
  const [params] = useSearchParams();
  const preparing = ["analysis", "prepare"].includes(params.get("view") ?? "");
  const [draft, setDraft] = useState<DetailEntry>();
  const [long, setLong] = useState(false),
    [all, setAll] = useState(false),
    [history, setHistory] = useState(false);
  const id = job.id,
    entries = job.entries ?? sampleEntries(job),
    url = validWebUrl(job.jobUrl);
  const edit = () => open({ kind: "edit", draft: { ...job }, editing: true });
  const change = () => open({ kind: "status", ids: [id], status: job.status });
  const add = (kind: DetailEntry["kind"]) =>
    setDraft({
      id: "",
      kind,
      title: "",
      body: "",
      at: kind === "reminder" ? "" : now(),
    });
  const save = (entry: DetailEntry) => {
    update(
      { entries: [entry, ...entries.filter((e) => e.id !== entry.id)] },
      "Saved " + entry.kind + ".",
    );
    setDraft(undefined);
  };
  const remove = (entry: DetailEntry) =>
    update(
      { entries: entries.filter((e) => e.id !== entry.id) },
      entry.kind === "reminder" ? "Reminder completed." : "Entry removed.",
    );
  const actions = (entry: DetailEntry) => (
    <ActionGroup
      label={entry.kind}
      onEdit={() => setDraft(entry)}
      actions={
        entry.kind === "reminder"
          ? [{ label: "Mark complete", onSelect: () => remove(entry) }]
          : [
              {
                label: "Delete " + entry.kind,
                destructive: true,
                onSelect: () => {
                  if (window.confirm("Delete this " + entry.kind + "?"))
                    remove(entry);
                },
              },
            ]
      }
    />
  );
  const byDate = (a: { at: string }, b: { at: string }) =>
    Date.parse(b.at) - Date.parse(a.at);
  const notes = entries.filter((e) => e.kind === "note").sort(byDate);
  const reminders = entries.filter((e) => e.kind === "reminder");
  if (job.followUp)
    reminders.push({
      id: "followup",
      title: "Follow up with recruiter",
      at: job.followUp,
      kind: "reminder",
      body: "",
    });
  reminders.sort((a, b) => byDate(b, a));
  const events: DetailEntry[] = [
    ...job.history.map((h, i) => ({
      id: "status-" + i,
      title: statusLabels[h.status],
      at: h.at,
      kind: "activity" as const,
      body: "",
    })),
    ...entries.filter((e) => e.kind === "activity"),
  ].sort(byDate);
  const primary = {
    contact: job.contact,
    contactRole: job.contactRole,
    contactPhone: job.contactPhone,
    contactEmail: job.contactEmail,
  };
  const editPrimary = () => open({ kind: "contact", id, draft: primary });
  const contacts = entries.filter((e) => e.kind === "contact");
  if (Object.values(primary).some(Boolean))
    contacts.unshift({
      id: "primary",
      kind: "contact",
      title: job.contact || "Recruiter",
      body: job.contactRole,
      phone: job.contactPhone,
      email: job.contactEmail,
      at: "",
    });
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify("Copied.");
    } catch {
      notify("Clipboard unavailable.");
    }
  };
  const follow = () => open({ kind: "followup", id, date: job.followUp });
  return (
    <div className="ji" data-design-id="compact-application-detail">
      <Link
        className="ja-back"
        to={
          preparing
            ? back +
              (back.includes("?") ? "&" : "?") +
              "application=" +
              encodeURIComponent(id)
            : back
        }
      >
        <ArrowLeft />
        {preparing ? "Application details" : "All applications"}
      </Link>
      <header className="ji-hero">
        <div className="ji-line">
          {avatar}
          <div className="ji-grow">
            <div className="ji-line">
              <h1>{job.title}</h1>
              <button onClick={change}>{status}</button>
            </div>
            <p>
              {[job.company, job.location, job.workMode, job.employment]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          {url && (
            <a
              className="ja-outline"
              target="_blank"
              rel="noreferrer"
              href={url}
            >
              Job posting <ExternalLink />
            </a>
          )}
          <ActionGroup
            label="application"
            onEdit={edit}
            actions={[
              { label: "Update status", onSelect: change },
              { label: "Set follow-up", onSelect: follow },
              ...(url
                ? [
                    {
                      label: "Open job posting",
                      onSelect: () =>
                        window.open(url, "_blank", "noopener,noreferrer"),
                    },
                  ]
                : []),
              {
                label: "Delete application",
                destructive: true,
                onSelect: () => open({ kind: "delete", id }),
              },
            ]}
          />
        </div>
        <div className="ji-meta">
          <CalendarDays />
          Applied {formatDate(job.appliedDate)}
          {[
            job.experience ?? (id === "sample-1" ? "3–5 years" : ""),
            job.salary ?? (id === "sample-1" ? "₹18–25 LPA" : ""),
            job.source,
            job.applicationMethod === "auto" || id.startsWith("extension-")
              ? "Via extension"
              : job.applicationMethod === "manual"
                ? "Manually added"
                : "",
          ]
            .filter(Boolean)
            .map((s, i) => (
              <span key={i}>{s}</span>
            ))}
        </div>
      </header>
      <div className="ji-grid">
        <MatchInsights
          job={job}
          notify={notify}
          prepare={() => open({ kind: "prepare", id })}
        />
      </div>
      {!preparing && (
        <div className="ji-grid ji-lower">
          <div className="ji-stack">
            <Documents {...props} />
            <section className="ji-card ji-description">
              <header>
                <h2>
                  <i>
                    <FileText />
                  </i>
                  Job description
                </h2>
                <ActionGroup
                  label="description"
                  onEdit={edit}
                  actions={
                    job.description
                      ? [
                          {
                            label: "Copy description",
                            onSelect: () => copy(job.description),
                          },
                        ]
                      : []
                  }
                />
              </header>
              <p>
                {job.description
                  ? long
                    ? job.description
                    : job.description.slice(0, 420) +
                      (job.description.length > 420 ? "…" : "")
                  : "No description saved."}
              </p>
              <footer>
                {job.description.length > 420 && (
                  <button onClick={() => setLong(!long)}>
                    {long ? "Show less" : "View full description"}
                  </button>
                )}
                <span>{job.source}</span>
                {url && (
                  <a href={url} target="_blank" rel="noreferrer">
                    View original <ExternalLink />
                  </a>
                )}
              </footer>
            </section>
            <section className="ji-card ji-notes">
              <header>
                <h2>
                  <i>
                    <NotebookPen />
                  </i>
                  Personal notes
                </h2>
                <button onClick={() => add("note")}>
                  <Plus />
                  Add note
                </button>
              </header>
              {job.notes && (
                <article>
                  <p className="ji-grow">{job.notes}</p>
                  <ActionGroup
                    label="application note"
                    onEdit={() => open({ kind: "notes", id, notes: job.notes })}
                    actions={[
                      {
                        label: "Delete note",
                        destructive: true,
                        onSelect: () => {
                          if (window.confirm("Delete this note?"))
                            update({ notes: "" }, "Note deleted.");
                        },
                      },
                    ]}
                  />
                </article>
              )}
              {notes.slice(0, all ? undefined : job.notes ? 1 : 2).map((n) => (
                <article key={n.id}>
                  <div className="ji-grow">
                    {n.title && <h3>{n.title}</h3>}
                    <p>{n.body}</p>
                    <small>{stamp(n.at)}</small>
                  </div>
                  {actions(n)}
                </article>
              ))}
              {notes.length + Number(!!job.notes) > 2 && (
                <footer>
                  <button onClick={() => setAll(!all)}>
                    {all ? "Show less" : "View all notes"}
                  </button>
                </footer>
              )}
            </section>
          </div>
          <div className="ji-stack">
            <section className="ji-card ji-reminders">
              <header>
                <h2>
                  <i>
                    <Bell />
                  </i>
                  Reminders
                </h2>
                <button onClick={() => add("reminder")}>
                  <Plus />
                  Add
                </button>
              </header>
              {!reminders.length && (
                <button onClick={follow}>Set a follow-up date</button>
              )}
              {reminders.map((r) => (
                <article key={r.id}>
                  <time>
                    {formatDate(r.at).split(" ")[1]}
                    <b>{r.at.slice(8, 10)}</b>
                  </time>
                  <div className="ji-grow">
                    <h3>{r.title}</h3>
                    <small>
                      {r.at.slice(0, 10) < localDate() ? "Overdue · " : ""}
                      {stamp(r.at)}
                    </small>
                    <p>{r.body}</p>
                  </div>
                  {r.id === "followup" ? (
                    <ActionGroup
                      label="follow-up"
                      onEdit={follow}
                      actions={[
                        {
                          label: "Mark complete",
                          onSelect: () =>
                            update({ followUp: "" }, "Follow-up completed."),
                        },
                      ]}
                    />
                  ) : (
                    actions(r)
                  )}
                </article>
              ))}
            </section>
            <section className="ji-card ji-history">
              <header>
                <h2>
                  <i>
                    <History />
                  </i>
                  Application timeline
                </h2>
                <button onClick={change}>Update status</button>
              </header>
              {events.slice(0, history ? undefined : 3).map((e) => (
                <article key={e.id}>
                  <Check />
                  <div className="ji-grow">
                    <h3>{e.title}</h3>
                    <small>{stamp(e.at)}</small>
                    <p>{e.body}</p>
                  </div>
                  {!e.id.startsWith("status-") && actions(e)}
                </article>
              ))}
              <footer>
                <button onClick={() => add("activity")}>
                  <Plus />
                  Add activity
                </button>
                {events.length > 3 && (
                  <button onClick={() => setHistory(!history)}>
                    {history ? "Show less" : "View all activity"}
                  </button>
                )}
              </footer>
            </section>
            <section className="ji-card ji-contacts">
              <header>
                <h2>
                  <i>
                    <Users />
                  </i>
                  Recruiter contacts
                </h2>
                <button
                  onClick={() =>
                    contacts.some((c) => c.id === "primary")
                      ? add("contact")
                      : editPrimary()
                  }
                >
                  <Plus />
                  Add
                </button>
              </header>
              {!contacts.length && <p>No contacts saved.</p>}
              {contacts.map((c) => (
                <article key={c.id}>
                  <b>
                    {c.title
                      .split(" ")
                      .slice(0, 2)
                      .map((s) => s[0])
                      .join("")}
                  </b>
                  <div className="ji-grow">
                    <h3>{c.title}</h3>
                    <small>{c.body}</small>
                    {c.email && (
                      <div className="ji-line">
                        <a href={"mailto:" + c.email}>
                          <Mail />
                          {c.email}
                        </a>
                        <button
                          aria-label="Copy email"
                          onClick={() => copy(c.email!)}
                        >
                          <Copy />
                        </button>
                      </div>
                    )}
                    {c.phone && (
                      <div className="ji-line">
                        <a href={"tel:" + c.phone}>
                          <Phone />
                          {c.phone}
                        </a>
                        <button
                          aria-label="Copy phone"
                          onClick={() => copy(c.phone!)}
                        >
                          <Copy />
                        </button>
                      </div>
                    )}
                    {c.url && validWebUrl(c.url) && (
                      <a
                        href={validWebUrl(c.url)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        LinkedIn <ExternalLink />
                      </a>
                    )}
                  </div>
                  {c.id === "primary" ? (
                    <ActionGroup
                      label="recruiter"
                      onEdit={editPrimary}
                      actions={[
                        {
                          label: "Delete contact",
                          destructive: true,
                          onSelect: () => {
                            if (window.confirm("Delete this contact?"))
                              update(
                                {
                                  contact: "",
                                  contactRole: "",
                                  contactEmail: "",
                                  contactPhone: "",
                                },
                                "Contact removed.",
                              );
                          },
                        },
                      ]}
                    />
                  ) : (
                    actions(c)
                  )}
                </article>
              ))}
            </section>
          </div>
        </div>
      )}
      {draft && (
        <EntryDialog
          entry={draft}
          save={save}
          close={() => setDraft(undefined)}
        />
      )}
    </div>
  );
}
