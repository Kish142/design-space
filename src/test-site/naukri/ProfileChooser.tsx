import { useState } from "react";

import { useTestSite, type SiteProfile } from "../shared/store";
import { Dialog } from "./Dialog";

interface ProfileChooserProps {
  onChoose: (profile: SiteProfile) => void;
  onClose: () => void;
}

export function ProfileChooser({ onChoose, onClose }: ProfileChooserProps) {
  const profiles = useTestSite((state) => state.profiles);
  const [chosenId, setChosenId] = useState(profiles[0].id);
  const chosen = profiles.find((profile) => profile.id === chosenId) ?? profiles[0];

  return (
    <Dialog title="Choose a profile to apply with" onClose={onClose}>
      {profiles.map((profile) => (
        <label key={profile.id} className="nk-choice">
          <input
            type="radio"
            name="profile"
            checked={profile.id === chosen.id}
            onChange={() => setChosenId(profile.id)}
          />
          <span>
            <strong>{profile.name}</strong>
            <br />
            <span className="nk-muted">{profile.resume?.name ?? "No resume"}</span>
          </span>
        </label>
      ))}
      <button type="button" className="nk-button" onClick={() => onChoose(chosen)}>
        Apply with this profile
      </button>
    </Dialog>
  );
}
