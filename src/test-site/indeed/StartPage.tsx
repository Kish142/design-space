import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { rememberJob } from "./apply-job";

/** Opens the form for a job, then drops the job from the address. */
export function StartPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const id = params.get("jk") ?? "";

  useEffect(() => {
    rememberJob(id);
    navigate("/indeed/smartapply/form/contact-info-module", { replace: true });
  }, [id, navigate]);

  return null;
}
