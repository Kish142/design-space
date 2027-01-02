import { useNavigate } from "react-router";
import { AskResKitPage } from "../../ask-reskit/pages/AskResKitPage";
import type { AskStart } from "../../ask-reskit/pages/AskResKitPage";
import { placeFor } from "../from-ask";
import type { FromAsk } from "../from-ask";

/** Ask ResKit answers everything. An answer that belongs to a page sends the user there, and the chat of that page continues it. */
export function AskToPagesPage({ start }: { start?: AskStart }) {
  const navigate = useNavigate();
  return <AskResKitPage start={start} wash pageOffer={answer => {
    const place = placeFor(answer);
    return place && { title: place.title, label: place.label, onClick: () => navigate(place.to, { state: { fromAsk: place.ask ?? true } satisfies FromAsk }) };
  }} />;
}
