import { useTestSite } from "../shared/store";
import { Dialog } from "./Dialog";

/** Never asks for a password, so nobody can type a real one here. */
export function SignInDialog({ onClose }: { onClose: () => void }) {
  const changeSettings = useTestSite((state) => state.changeSettings);
  return (
    <Dialog title="Sign in to apply" onClose={onClose}>
      <p>This test site has one made-up account and no password.</p>
      <button
        type="button"
        className="nk-button"
        onClick={() => {
          changeSettings({ account: "normal" });
          onClose();
        }}
      >
        Continue as Test Candidate
      </button>
    </Dialog>
  );
}
