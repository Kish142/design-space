import { useEffect, useState } from "react";

import type { SiteJob } from "../shared/site-job";
import { useTestSite, type Draft, type Submission } from "../shared/store";
import { useQuickApply, type ApplyFiles } from "../shared/useQuickApply";
import type { StoredFile } from "../shared/useUpload";
import { findErrors, type FieldSpec, type Values } from "./fields";

const NO_FILES: Record<string, StoredFile> = {};

interface AtsFormOptions {
  site: Submission["site"];
  /** Called when the site shows nothing after sending, or nothing more. */
  onQuiet: () => void;
  /** What the form already holds the first time it is opened. */
  startingValues?: Values;
  startingFiles?: Record<string, StoredFile>;
}

/**
 * A form in the browser. Uploaded files are kept at once, and answers when the site saves them,
 * so what was typed since then is lost with the page.
 */
export function useAtsForm(job: SiteJob, options: AtsFormOptions) {
  const { site, onQuiet, startingValues, startingFiles = NO_FILES } = options;
  const draft = useTestSite((state) => state.applications[job.id]?.draft);
  const { setApplication, changeSettings } = useTestSite.getState();
  const [values, setValues] = useState<Values>(() => ({ ...startingValues, ...draft?.values }));
  const [errors, setErrors] = useState<Values>({});
  const { status, apply } = useQuickApply(job, site, { onQuiet });
  const files = draft?.files ?? startingFiles;

  const save = (change: Partial<Draft> = {}) => {
    const saved = useTestSite.getState().applications[job.id]?.draft;
    setApplication(job.id, {
      draft: { screen: 0, files: startingFiles, ...saved, values, resumeId: null, ...change },
    });
  };

  return {
    values,
    errors,
    files,
    screen: draft?.screen ?? 0,
    status,
    save,
    /** Takes in several answers at once, such as those read from a resume. */
    fill: (answers: Values) => {
      setValues((current) => ({ ...current, ...answers }));
      const answered = Object.keys(answers).filter((id) => answers[id]);
      setErrors((current) => ({
        ...current,
        ...Object.fromEntries(answered.map((id) => [id, ""])),
      }));
    },
    change: (id: string, value: string) => {
      setValues((current) => ({ ...current, [id]: value }));
      setErrors((current) => ({ ...current, [id]: "" }));
    },
    setFile: (field: string, file: StoredFile) => {
      const saved = useTestSite.getState().applications[job.id]?.draft;
      save({
        values: saved?.values ?? {},
        files: { ...(saved?.files ?? startingFiles), [field]: file },
      });
      setErrors((current) => ({ ...current, [field]: "" }));
    },
    /** Shows what is missing, and returns whether nothing is. */
    check: (fields: FieldSpec[], neededFiles: [field: string, label: string][] = []) => {
      const found = findErrors(fields, values);
      for (const [field, label] of neededFiles) {
        if (!files[field]) found[field] = `${label} is required`;
      }
      setErrors(found);
      return Object.keys(found).length === 0;
    },
    submit: (sent: ApplyFiles) => {
      save();
      if (useTestSite.getState().settings.session === "expires") {
        changeSettings({ session: "signed-out" });
      } else apply(sent);
    },
  };
}

export type AtsForm = ReturnType<typeof useAtsForm>;

/** Whether a step is there yet, for sites that load each one. */
export function useStepReady(step: string) {
  const late = useTestSite((state) => state.settings.steps === "late");
  const [loaded, setLoaded] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(step), 2000);
    return () => window.clearTimeout(timer);
  }, [step]);
  return !late || loaded === step;
}
