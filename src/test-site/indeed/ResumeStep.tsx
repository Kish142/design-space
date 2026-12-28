import { FileText } from "lucide-react";
import { useRef } from "react";

import { timeAgo } from "../shared/format";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { useUpload } from "../shared/useUpload";
import { FILE_TYPES, PROFILE_RESUME } from "./steps";

const UPLOAD_CARD = "resume-selection-file-resume-upload-radio-card";

interface ResumeStepProps {
  selected: string | null;
  onSelect: (id: string) => void;
  onBusy: (busy: boolean) => void;
}

/**
 * Two cards: the account's newest resume file and the profile resume.
 * The file from an earlier application is already selected, and an upload takes its place.
 */
export function ResumeStep({ selected, onSelect, onBusy }: ResumeStepProps) {
  const { data } = useMarkup();
  const saved = useTestSite((state) => state.resumes[0]);
  const addResume = useTestSite((state) => state.addResume);
  const inputRef = useRef<HTMLInputElement>(null);
  const { message, upload } = useUpload({
    types: FILE_TYPES,
    maxMegabytes: 5,
    onDone: (file) => {
      addResume({ ...file, usedAt: Date.now() });
      onSelect(file.id);
    },
    onBusy,
  });

  const card = saved ? "resume-selection-file-resume-radio-card" : UPLOAD_CARD;
  return (
    <fieldset className="in-cards">
      <legend className="in-hidden">Resume</legend>
      <div
        className={`in-resume ${saved && selected === saved.id ? "is-selected" : ""}`}
        {...data({ "data-testid": card })}
      >
        <label>
          <input
            type="radio"
            name="resume-selection"
            checked={Boolean(saved) && selected === saved?.id}
            {...data({ "data-testid": `${card}-input` })}
            onChange={() => {
              if (saved) onSelect(saved.id);
              else inputRef.current?.click();
            }}
          />
          <FileText size={24} aria-hidden />
          <span>
            <span {...data({ "data-testid": `${card}-label` })}>
              {saved ? saved.name : "Upload a resume"}
            </span>
            <small className="in-muted">
              {saved ? `Uploaded ${timeAgo(saved.usedAt)}` : "PDF, DOCX, DOC, RTF or TXT, 5 MB max"}
            </small>
          </span>
        </label>
        {saved && (
          <button
            type="button"
            className="in-button is-outline"
            {...data({ "data-testid": "ResumeOptionsMenu-upload" })}
            onClick={() => inputRef.current?.click()}
          >
            Upload a different file
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          hidden
          aria-label="Resume file"
          accept={FILE_TYPES.join(",")}
          {...data({ "data-testid": `${card}-file-input` })}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void upload(chosen);
            event.target.value = "";
          }}
        />
        {message && (
          <p role={message === "Uploading" ? "status" : "alert"} className="in-upload-message">
            {message}
          </p>
        )}
      </div>
      <div className={`in-resume ${selected === PROFILE_RESUME.id ? "is-selected" : ""}`}>
        <label>
          <input
            type="radio"
            name="resume-selection"
            checked={selected === PROFILE_RESUME.id}
            {...data({ "data-testid": "resume-selection-indeed-resume-radio-card-input" })}
            onChange={() => onSelect(PROFILE_RESUME.id)}
          />
          <FileText size={24} aria-hidden />
          <span>
            {PROFILE_RESUME.name}
            <small className="in-muted">Made from your profile</small>
          </span>
        </label>
      </div>
    </fieldset>
  );
}
