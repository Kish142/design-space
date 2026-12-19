import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Check, BriefcaseBusiness, GraduationCap, Layers, FolderKanban, CloudUpload, FileText, FileUp, FilePenLine, FileCheck, ScanText, Info, AlertCircle, CloudOff, FileWarning, FileX, Clock3, Activity, RefreshCw, X } from "lucide-react";
import { AiIcon } from "../../../../design-system/icons/AiIcon";
import { useOnboardingPath } from "../../OnboardingVariant";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { OnboardingStepHeader } from "../../components/OnboardingStepHeader";
import { SelectionCard } from "../../../../design-system/forms/FormControls";
import "./career-setup.css";

type Method = "upload" | "manual";
type Status = "idle" | "processing" | "success" | "error" | "limit";
type ImportFailure = "upload" | "extract" | "invalid" | "unreadable";
type DemoOutcome = "success" | ImportFailure | "limit";
type Variant = "a" | "b";
const base = "/designs/onboarding/";
const hourlyImportLimit = 5;
const failureDetails = {
  upload: { title: "Resume upload failed", description: "The file could not be uploaded. Check your connection and try again.", note: "Your selected file is still available.", retry: "Retry upload", Icon: CloudOff },
  extract: { title: "Unable to extract your resume", description: "Your file was uploaded, but we couldn’t extract its contents.", note: "No need to upload the same file again.", retry: "Retry extraction", Icon: FileWarning },
  invalid: { title: "This file cannot be imported", description: "Choose a non-empty PDF or DOCX document up to 10 MB.", note: "The file has not been uploaded.", retry: null, Icon: FileX },
  unreadable: { title: "Couldn’t read your resume", description: "Try a readable, text-based PDF or DOCX with your professional details.", note: "No information has been imported.", retry: null, Icon: ScanText },
} as const;
const extractionMessages = ["Reading your personal information...", "Identifying work experience...", "Finding education details...", "Finding your projects...", "Finding your skills...", "Finding additional details..."] as const;
const options = [
  { id: "upload", title: "Upload your resume", description: "Already have a resume? Let ResKit extract your professional details and save you time.", short: "Import your existing professional details.", Icon: FileUp, benefits: ["Import experience, education and skills", "AI-assisted information extraction", "Review and edit before saving"], note: "Faster setup" },
  { id: "manual", title: "Start from scratch", description: "Build your career profile step by step, with or without previous professional experience.", short: "Build your career profile step by step.", Icon: FilePenLine, benefits: ["Add your professional details manually", "Guided sections for your career background", "Build at your own pace"], note: "No resume required" },
] as const;

// Prototype only: file metadata is retained in memory; no document content leaves the browser.
let draft: { method: Method | null; file: File | null; imported: boolean } = { method: null, file: null, imported: false };

export function CareerSetupDesignA() { return <CareerSetup variant="a" />; }
export function CareerSetupDesignB() { return <CareerSetup variant="b" />; }

function CareerSetup({ variant }: { variant: Variant }) {
  const navigate = useNavigate();
  const pagePath = useOnboardingPath();
  const [method, setMethod] = useState<Method | null>(draft.method);
  const [file, setFile] = useState<File | null>(draft.file);
  const [phase, setPhase] = useState<"choose" | "upload">("choose");
  const [status, setStatus] = useState<Status>(draft.imported ? "success" : "idle");
  const [failure, setFailure] = useState<ImportFailure | null>(null);
  const [invalidFileName, setInvalidFileName] = useState("");
  const [extractionProgress, setExtractionProgress] = useState(-1);
  const [dragging, setDragging] = useState(false);
  const [demoOutcome, setDemoOutcome] = useState<DemoOutcome>("success");
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const compact = variant === "b";
  const uploadVisible = method === "upload" && (compact || phase === "upload");
  const busy = status === "processing";
  const showChoices = compact || phase === "choose";
  const errorDetails = failure ? failureDetails[failure] : null;
  const isLimit = status === "limit";
  const sectionCount = extractionMessages.length;
  const completedSections = Math.max(0, extractionProgress);
  const readingFile = extractionProgress < 0;
  const extractionComplete = completedSections === sectionCount;
  const processingMessage = readingFile ? "Reading your resume..." : extractionMessages[completedSections] ?? "Preparing your review...";
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);

  function cancelImport() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    setStatus(draft.imported ? "success" : "idle");
    setExtractionProgress(-1);
    setFailure(null);
    setInvalidFileName("");
  }
  function choose(value: Method) {
    if (busy) return;
    setMethod(value);
    draft = { ...draft, method: value };
  }
  function selectFile(next?: File) {
    if (!next || busy || isLimit) return;
    if (!/\.(pdf|docx)$/i.test(next.name) || next.size > 10 * 1024 * 1024 || next.size === 0) {
      setInvalidFileName(next.name);
      setFailure("invalid");
      setFile(null);
      draft = { ...draft, file: null, imported: false };
      setStatus("error");
      return;
    }
    setFile(next);
    draft = { ...draft, file: next, imported: false };
    setStatus("idle");
    setFailure(null);
    setInvalidFileName("");
  }
  function removeFile() {
    cancelImport();
    setFile(null);
    draft = { ...draft, file: null, imported: false };
    setStatus("idle");
  }
  function importResume() {
    if (!file || busy || isLimit) return;
    setFailure(null);
    setInvalidFileName("");
    setExtractionProgress(-1);
    draft = { ...draft, imported: false };
    const outcome = demoOutcome;
    setDemoOutcome("success");
    // Preview outcomes only; there is no network upload or server-side quota.
    if (outcome === "limit") {
      setStatus("limit");
      return;
    }
    if (outcome === "invalid") {
      setInvalidFileName(file.name);
      setFailure("invalid");
      setFile(null);
      draft = { ...draft, file: null };
      setStatus("error");
      return;
    }
    if (outcome === "upload") {
      setFailure("upload");
      setStatus("error");
      return;
    }
    setStatus("processing");

    // Simulate individual extraction events for the design preview only.
    function advance(step: number) {
      if ((step === 0 && outcome === "unreadable") || (step === sectionCount && outcome === "extract")) {
        timer.current = null;
        setFailure(outcome === "unreadable" ? "unreadable" : "extract");
        setStatus("error");
        return;
      }
      setExtractionProgress(step);
      if (step < sectionCount) {
        timer.current = setTimeout(() => advance(step + 1), 700);
      } else {
        timer.current = setTimeout(() => {
          timer.current = null;
          draft = { ...draft, imported: true };
          setStatus("success");
        }, 400);
      }
    }
    timer.current = setTimeout(() => advance(0), 650);
  }
  function manual() {
    cancelImport();
    choose("manual");
    setPhase("choose");
    navigate(pagePath(base + "professional-background"), { state: { method: "manual", demoImport: false } });
  }
  function next() {
    if (busy || !method) return;
    if (method === "manual" || (uploadVisible && status === "success")) {
      navigate(pagePath(base + "professional-background"), { state: { method, demoImport: method === "upload" } });
    } else if (!compact && phase === "choose") {
      setPhase("upload");
    } else if (!isLimit && (status !== "error" || errorDetails?.retry)) {
      importResume();
    }
  }
  const nextLabel = uploadVisible && status !== "success" ? isLimit ? "Import unavailable" : errorDetails?.retry ?? "Import resume" : "Continue";
  const disabled = !method || busy || (uploadVisible && (!file || isLimit || (status === "error" && !errorDetails?.retry)));
  return (
    <OnboardingLayout active={2} completed={1}>
      <form className="cs-page" onSubmit={event => { event.preventDefault(); if (!disabled) next(); }}>
        <OnboardingStepHeader step={2} title="Career Setup" description="Choose how you'd like to build your career profile." />
        <div className="cs-body">
          {showChoices && <>
            <fieldset className="cs-methods" disabled={busy}>
              <legend>How would you like to get started?</legend>
              <p>Choose the method that works best for you.</p>
              <div className={compact ? "cs-grid cs-compact" : "cs-grid"}>
                {options.map(({ id, title, description, short, Icon, benefits, note }) => (
                  <SelectionCard key={id} className="cs-method" name="career-method" value={id} checked={method === id} onChange={() => choose(id)} disabled={busy} designId={"career-method-" + id}>
                    <span className={"cs-method-icon cs-" + id}><Icon size={compact ? 26 : 34} aria-hidden="true" /></span>
                    <span className="cs-method-copy">
                      <span className="cs-method-title">{title}</span>
                      <span className="cs-description">{compact ? short : description}</span>
                    </span>
                    {!compact && <>
                      <span className="cs-benefits">{benefits.map(item => <span key={item}><Check size={14} aria-hidden="true" />{item}</span>)}</span>
                      <span className={"cs-note cs-" + id}>{note}</span>
                    </>}
                  </SelectionCard>
                ))}
              </div>
            </fieldset>
            {!uploadVisible && <p className="cs-chip" data-design-id="career-method-info"><Info size={14} />{method === "manual" ? "Continue to add your professional background manually." : "Both methods allow you to review and update your details."}</p>}
          </>}
          {uploadVisible && <section className="cs-upload-panel" data-design-id="resume-upload-panel" data-design-tokens="--surface-card --border-default">
            <h2>{compact ? "Resume upload" : "Upload your resume"}</h2>
            <p className="cs-description">Select one resume to import your professional background.</p>
            <input ref={input} type="file" accept=".pdf,.docx" hidden onChange={event => { selectFile(event.target.files?.[0]); event.target.value = ""; }} />
            {status === "error" || isLimit ? null : !file ? <div className={"cs-drop " + (dragging ? "cs-dragging" : "")} data-design-id="resume-dropzone" onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); selectFile(event.dataTransfer.files[0]); }}>
              <CloudUpload size={36} aria-hidden="true" />
              <strong>Drag and drop your resume here</strong>
              <span>or browse files from your device</span>
              <button type="button" className="cs-secondary" onClick={() => input.current?.click()}>Browse files</button>
              <small>PDF or DOCX · Max 10 MB</small>
            </div> : !busy && status !== "success" ? <div className="cs-file" data-design-id="selected-resume-file">
              <span className="cs-file-icon"><FileText size={22} /></span>
              <div><strong>{file.name}</strong><small>{Math.max(1, Math.round(file.size / 1024))} KB · Ready to import</small></div>
              <button type="button" className="cs-icon-button" aria-label="Remove resume" disabled={busy} onClick={removeFile}><X size={18} /></button>
            </div> : null}
            {file && status === "idle" && <button type="button" className="cs-text-button" onClick={() => input.current?.click()}>Choose a different file</button>}
            {busy && <section className="cs-extraction" aria-label="Resume extraction" data-design-id="resume-processing" data-design-tokens="--primary --surface-green-soft --primary-300 --border-strong">
              <div className="cs-extraction-header">
                <div className="cs-extraction-ai"><AiIcon size={25} /></div>
                <div className="cs-extraction-heading" role="status">
                  <strong>Extracting your career details</strong>
                  <p>{processingMessage}</p>
                </div>
                <button type="button" className="cs-secondary cs-extraction-cancel" onClick={cancelImport}>Cancel</button>
              </div>
              <div className="cs-extraction-progress-area">
                <div className="cs-extraction-progress-label"><span>Extraction progress</span><strong>{completedSections} <span>of {sectionCount} sections</span></strong></div>
                <div className="cs-extraction-track" role="progressbar" aria-label="Simulated extracted sections" aria-valuenow={completedSections} aria-valuemin={0} aria-valuemax={sectionCount}>
                  <span style={{ width: `${(completedSections / sectionCount) * 100}%` }} />
                </div>
              </div>
              <div className="cs-extraction-steps">
                <div className={"cs-extraction-step " + (readingFile ? "is-active" : "is-complete")}>
                  <span className="cs-extraction-marker">{readingFile ? <FileText size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}</span>
                  <div><strong>Read your file</strong><small>{readingFile ? <><span className="cs-extraction-spinner" aria-hidden="true" /> In progress</> : "Completed"}</small></div>
                </div>
                <span className={"cs-extraction-connector " + (!readingFile ? "is-complete" : "")} aria-hidden="true" />
                <div className={"cs-extraction-step " + (readingFile ? "is-pending" : extractionComplete ? "is-complete" : "is-active")}>
                  <span className="cs-extraction-marker">{extractionComplete ? <Check size={15} aria-hidden="true" /> : <ScanText size={15} aria-hidden="true" />}</span>
                  <div><strong>Extract details</strong><small>{readingFile ? "Waiting" : extractionComplete ? "Completed" : <><span className="cs-extraction-spinner" aria-hidden="true" /> In progress</>}</small></div>
                </div>
                <span className={"cs-extraction-connector " + (extractionComplete ? "is-complete" : "")} aria-hidden="true" />
                <div className={"cs-extraction-step " + (extractionComplete ? "is-complete" : "is-pending")}>
                  <span className="cs-extraction-marker">{extractionComplete ? <Check size={15} aria-hidden="true" /> : <FileCheck size={15} aria-hidden="true" />}</span>
                  <div><strong>Ready to review</strong><small>{extractionComplete ? "Completed" : "Waiting"}</small></div>
                </div>
              </div>
              <p className="cs-extraction-notice"><Info size={14} aria-hidden="true" /><span>Keep this page open; leaving it stops the import.</span></p>
            </section>}
            {status === "success" && file && <section className="cs-result" aria-label="Resume extraction result" data-design-id="resume-import-success" data-design-tokens="--primary --surface-green-soft --primary-300 --success-300 --info-300 --violet-300 --warning-300">
              <div className="cs-result-header">
                <span className="cs-result-check"><Check size={26} aria-hidden="true" /></span>
                <div className="cs-result-heading" role="status">
                  <strong>Your resume is ready to review</strong>
                  <span className="cs-result-filename"><FileText size={14} aria-hidden="true" />{file.name}</span>
                </div>
                <button className="cs-secondary cs-result-replace" type="button" onClick={() => input.current?.click()}><FileUp size={15} aria-hidden="true" /> Use a different file</button>
              </div>
              <div className="cs-result-summary" aria-label="Example extracted section counts">
                {[
                  { count: 2, label: "Experience", Icon: BriefcaseBusiness, tone: "experience" },
                  { count: 1, label: "Education", Icon: GraduationCap, tone: "education" },
                  { count: 25, label: "Skills", Icon: Layers, tone: "skills" },
                  { count: 2, label: "Projects", Icon: FolderKanban, tone: "projects" },
                ].map(({ count, label, Icon, tone }) => <div className="cs-result-stat" key={tone}>
                  <span className={"cs-result-stat-icon cs-result-" + tone}><Icon size={17} aria-hidden="true" /></span>
                  <div><strong>{count}</strong><small>{label}</small></div>
                </div>)}
              </div>
              <p className="cs-result-note"><Info size={14} aria-hidden="true" /><span>Example results only. You'll review everything in the next step before saving.</span></p>
            </section>}
            {status === "error" && errorDetails && <section className="cs-import-feedback cs-import-error" aria-label="Resume import error" data-design-id="resume-import-error" data-design-tokens="--error --error-100 --error-200 --error-300">
              <div className="cs-feedback-header">
                <span className="cs-feedback-icon"><errorDetails.Icon size={25} aria-hidden="true" /></span>
                <div className="cs-feedback-heading" role="alert">
                  <strong>{errorDetails.title}</strong>
                  <span className="cs-feedback-filename"><FileText size={14} aria-hidden="true" />{failure === "invalid" ? invalidFileName : file?.name}</span>
                </div>
                {errorDetails.retry && <button type="button" className="cs-feedback-action cs-feedback-retry" onClick={importResume}><RefreshCw size={15} aria-hidden="true" />{errorDetails.retry}</button>}
              </div>
              <div className="cs-feedback-detail">
                <AlertCircle size={15} aria-hidden="true" /><span>{errorDetails.description}</span>
                <button type="button" className="cs-feedback-action cs-feedback-replace" onClick={() => input.current?.click()}><FileUp size={15} aria-hidden="true" />Use a different file</button>
              </div>
              <div className="cs-feedback-footer"><span className="cs-feedback-note"><Info size={14} aria-hidden="true" />{errorDetails.note}</span><button type="button" className="cs-feedback-manual-link" onClick={manual}>Continue with manual setup <ArrowRight size={14} aria-hidden="true" /></button></div>
            </section>}
            {isLimit && <section className="cs-import-feedback cs-import-limit" aria-label="Resume import limit reached" data-design-id="resume-import-limit" data-design-tokens="--warning --warning-100 --warning-200 --warning-300">
              <div className="cs-feedback-header">
                <span className="cs-feedback-icon"><Clock3 size={25} aria-hidden="true" /></span>
                <div className="cs-feedback-heading" role="status">
                  <strong>You've reached the import limit</strong>
                  <p>You can import up to {hourlyImportLimit} resumes per hour. Try again later or enter your details manually.</p>
                </div>
              </div>
              <div className="cs-limit-usage">
                <span className="cs-limit-label"><Activity size={15} aria-hidden="true" />Hourly import limit</span>
                <div className="cs-limit-meter" role="meter" aria-label="Simulated hourly imports used" aria-valuemin={0} aria-valuemax={hourlyImportLimit} aria-valuenow={hourlyImportLimit}>{Array.from({ length: hourlyImportLimit }, (_, index) => <span key={index} />)}</div>
                <strong>{hourlyImportLimit} / {hourlyImportLimit} <small>used</small></strong>
              </div>
              <div className="cs-feedback-footer"><span className="cs-feedback-note"><FileText size={14} aria-hidden="true" />{file?.name}</span><button type="button" className="cs-limit-manual" onClick={manual}><FilePenLine size={15} aria-hidden="true" />Enter details manually <ArrowRight size={14} aria-hidden="true" /></button></div>
            </section>}
            <div className="cs-demo"><span>Prototype only · No real upload or AI processing.</span>{!busy && status !== "success" && (isLimit ? <button type="button" className="cs-text-button" onClick={cancelImport}>Reset limit preview</button> : <label className="cs-demo-outcome">Preview outcome <select value={demoOutcome} onChange={event => setDemoOutcome(event.target.value as DemoOutcome)}><option value="success">Success</option><option value="upload">Upload failed</option><option value="extract">Extraction failed</option><option value="invalid">Invalid file</option><option value="unreadable">Unreadable resume</option><option value="limit">Import limit reached</option></select></label>)}</div>
          </section>}
        </div>
        <footer className="ob-form-footer cs-footer" data-design-id="onboarding-footer">
          {!compact && phase === "upload" ? <button type="button" className="ob-form-back" onClick={() => { cancelImport(); setPhase("choose"); }}><ArrowLeft size={16} /> Back</button> : <Link className="ob-form-back" to={pagePath(base + "personal-information")}><ArrowLeft size={16} /> Back</Link>}
          <button className="ob-form-next" type="submit" disabled={disabled} data-design-id="continue-button">{busy ? "Importing…" : nextLabel}<ArrowRight size={16} /></button>
        </footer>
      </form>
    </OnboardingLayout>
  );
}
