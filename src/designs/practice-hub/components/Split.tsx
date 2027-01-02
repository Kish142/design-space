import type { ReactNode } from "react";

/** The two halves of a full page: the question on the left, and the answer on the right. */
export const Split = ({ question, answers }: { question: ReactNode; answers: ReactNode }) => (
  <div className="pht-split">
    <section className="pht-question" data-design-id="pht-question" data-design-name="Question side" data-design-tokens="--text-primary">{question}</section>
    <section className="pht-answers" data-design-id="pht-answers" data-design-name="Answer side" data-design-tokens="--surface-card --primary">{answers}</section>
  </div>
);
