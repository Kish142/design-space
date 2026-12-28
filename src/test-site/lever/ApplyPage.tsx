import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { CardFields } from "./CardFields";
import { LocationField } from "./LocationField";
import { PostingHeader, PostingNotFound, SiteFrame } from "./PostingFrame";
import { findPosting, postingPath, type Posting } from "./postings";
import { Required, ResumeField, type UploadedFile } from "./ResumeField";

const EQUAL_OPPORTUNITY = [
  { name: "eeo[gender]", label: "Gender", options: ["Male", "Female", "Decline to self-identify"] },
  {
    name: "eeo[veteran]",
    label: "Veteran status",
    options: ["I am a veteran", "I am not a veteran", "Decline to self-identify"],
  },
];

/** What the site finds in a resume. The wrong version mixes up people and puts a job title as company. */
const READ_FROM_RESUME = {
  correct: {
    name: "Test Candidate",
    email: "test.candidate@example.com",
    phone: "9000000000",
    org: "Kestrel Freight",
  },
  wrong: {
    name: "Curriculum Vitae",
    email: "old.address@example.com",
    phone: "20192023",
    org: "Senior React Developer",
  },
};

export function ApplyPage() {
  const { company: site, postingId } = useParams();
  const posting = findPosting(site, postingId);
  const [round, setRound] = useState(0);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(false), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!posting) return <PostingNotFound />;
  return (
    <SiteFrame
      title={`${posting.company} - ${posting.title}`}
      site={posting.site}
      company={posting.company}
    >
      <PostingHeader posting={posting} />
      <main className="lv-content">
        <ApplicationForm
          key={`${posting.id}-${round}`}
          posting={posting}
          onCleared={(showMessage) => {
            setRound(round + 1);
            setToast(showMessage);
            window.scrollTo(0, 0);
          }}
        />
      </main>
      {toast && (
        <div className="lv-toast" role="status">
          Application submitted!
        </div>
      )}
    </SiteFrame>
  );
}

interface ApplicationFormProps {
  posting: Posting;
  onCleared: (showMessage: boolean) => void;
}

/** A plain form: the page reads each answer from its field only when it is sent. */
function ApplicationForm({ posting, onCleared }: ApplicationFormProps) {
  const { cx, data } = useMarkup();
  const navigate = useNavigate();
  const { settings, addSubmission, setApplication } = useTestSite();
  const { appliedAt } = useApplication(posting);
  const [resume, setResume] = useState<UploadedFile | null>(null);
  const [coverLetter, setCoverLetter] = useState<UploadedFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  const [refused, setRefused] = useState(false);
  const [sending, setSending] = useState(false);
  const [reloads, setReloads] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const changedFields = useRef(new Set<string>());
  const timer = useRef<number | undefined>(undefined);

  const needsCoverLetter = posting.card?.questions.some(({ kind }) => kind === "file") ?? false;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Only a real change event protects an answer from being replaced by the resume's text.
  useEffect(() => {
    const form = formRef.current;
    const onChange = (event: Event) => {
      if (event.target instanceof HTMLInputElement) changedFields.current.add(event.target.name);
    };
    form?.addEventListener("change", onChange);
    return () => form?.removeEventListener("change", onChange);
  }, []);

  const fillFromResume = () => {
    if (settings.parsing === "unreadable") return;
    for (const [name, value] of Object.entries(READ_FROM_RESUME[settings.parsing])) {
      const field = formRef.current?.elements.namedItem(name);
      if (field instanceof HTMLInputElement && !changedFields.current.has(name)) {
        field.value = value;
      }
    }
  };

  const send = () => {
    setRefused(false);
    setSending(true);
    const { outcome } = settings;
    // The site takes one application per person, and doesn't say why it refuses another.
    const repeated = appliedAt !== undefined;

    if (!repeated && wasReceived(outcome)) {
      addSubmission({
        id: crypto.randomUUID(),
        at: Date.now(),
        jobId: posting.id,
        title: posting.title,
        company: posting.company,
        site: "Lever-style",
        resumeId: resume?.id ?? null,
        resumeName: resume?.name ?? null,
        coverLetterId: coverLetter?.id ?? null,
        coverLetterName: coverLetter?.name ?? null,
        outcome,
      });
      setApplication(posting.id, { appliedAt: Date.now() + answerDelay(outcome) });
    }
    if (outcome === "hang") return;

    timer.current = window.setTimeout(() => {
      if (repeated || outcome === "error") {
        setRefused(true);
        setSending(false);
        // The real page reloads here, which keeps the text but loses the files.
        setReloads(reloads + 1);
        setResume(null);
        setCoverLetter(null);
        setChecked(false);
        window.scrollTo(0, 0);
      } else if (outcome === "no-message" || outcome === "toast") {
        onCleared(outcome === "toast");
      } else if (posting.endsOnCompanySite) {
        navigate(`/company/${posting.site}/home`);
      } else {
        navigate(`${postingPath(posting)}/thanks`);
      }
    }, answerDelay(outcome));
  };

  const textField = (name: string, label: string, type: string, required = false) => (
    <li key={name} className={cx("lv-question", "application-question")}>
      <label htmlFor={name} className={cx("lv-label", "application-label")}>
        {label} {required && <Required />}
      </label>
      <div className={cx("lv-field", "application-field")}>
        <input
          id={name}
          name={name}
          type={type}
          required={required}
          {...data({ "data-qa": `${name}-input` })}
        />
      </div>
    </li>
  );

  return (
    <form
      ref={formRef}
      id="application-form"
      className={cx("lv-form", "application-form")}
      onSubmit={(event) => {
        event.preventDefault();
        setChecked(true);
        const filesMissing =
          (posting.resumeRequired && !resume) || (needsCoverLetter && !coverLetter);
        if (filesMissing) formRef.current?.scrollIntoView({ block: "start" });
        else send();
      }}
    >
      {refused && (
        <p className={cx("lv-banner", "error-message")} role="alert">
          ✱ There was an error verifying your application. Please try again.
        </p>
      )}
      <section>
        <h4>Submit your application</h4>
        <ul>
          <ResumeField
            key={reloads}
            file={resume}
            required={posting.resumeRequired}
            missing={checked && posting.resumeRequired}
            parsing={settings.parsing}
            onChange={setResume}
            onBusy={setBusy}
            onRead={fillFromResume}
          />
          {textField("name", "Full name", "text", true)}
          {textField("email", "Email", "email", true)}
          {textField("phone", "Phone", "text")}
          <LocationField />
          {textField("org", "Current company", "text")}
        </ul>
      </section>
      <section>
        <h4>Links</h4>
        <ul>
          {posting.links.map((link) =>
            textField(`urls[${link}]`, `${link} URL`, "url", posting.requiredLink === link),
          )}
        </ul>
      </section>
      {posting.card && (
        <CardFields
          card={posting.card}
          coverLetter={coverLetter}
          missingFile={checked}
          onCoverLetter={setCoverLetter}
        />
      )}
      <section>
        <h4 id="additional">Additional information</h4>
        <textarea
          id="additional-information"
          name="comments"
          rows={5}
          aria-labelledby="additional"
          placeholder="Add a cover letter or anything else you want to share."
        />
      </section>
      {posting.equalOpportunity && (
        <section>
          <h4>Equal employment opportunity information</h4>
          <p className="lv-muted">Your answers are optional and won’t affect your application.</p>
          <ul>
            {EQUAL_OPPORTUNITY.map(({ name, label, options }) => (
              <li key={name} className={cx("lv-question", "application-question")}>
                <label htmlFor={name} className={cx("lv-label", "application-label")}>
                  {label}
                </label>
                <div className={cx("lv-field", "application-field")}>
                  <select id={name} name={name} defaultValue="">
                    <option value="">Select ...</option>
                    {options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {/* The visible button isn't a submit button. It presses a hidden one, as on the real form. */}
      <button
        id="btn-submit"
        type="button"
        className={cx("lv-button is-submit", "postings-btn template-btn-submit")}
        {...data({ "data-qa": "btn-submit" })}
        disabled={busy || sending}
        onClick={() => formRef.current?.requestSubmit()}
      >
        {sending ? "Submitting…" : "Submit application"}
      </button>
      <button type="submit" hidden tabIndex={-1} aria-hidden>
        Submit
      </button>
    </form>
  );
}
