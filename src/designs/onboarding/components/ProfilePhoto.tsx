import { useRef, useState } from "react";
import { Camera, UserRound, Upload } from "lucide-react";

export function ProfilePhoto({ photo, onPhotoChange, card = false }: { photo: string; onPhotoChange: (photo: string) => void; card?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  function upload(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP image up to 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { onPhotoChange(String(reader.result)); setError(""); };
    reader.onerror = () => setError("Unable to read this image.");
    reader.readAsDataURL(file);
  }
  return (
    <section className="ob-photo" data-design-id="profile-photo-section">
      <div className="ob-avatar" data-design-id="profile-photo-preview" data-design-tokens="--primary-300 --primary-200">
        {photo ? <img src={photo} alt="Selected profile photo" /> : <UserRound size={42} strokeWidth={1.5} aria-hidden="true" />}
      </div>
      <div>
        <h2>Profile photo <span>(Optional)</span></h2>
        <p>Personalize your profile with a photo.</p>
        <div className="ob-photo-actions">
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => { upload(event.target.files?.[0]); event.target.value = ""; }} />
          <button type="button" onClick={() => input.current?.click()} data-design-id="upload-photo-button" data-design-tokens="--primary --border-strong --surface-card">{card ? <Upload size={16} /> : <Camera size={16} />}{photo ? "Change photo" : "Upload photo"}</button>
          {photo && <button type="button" onClick={() => { onPhotoChange(""); setError(""); }} data-design-id="remove-photo-button">Remove</button>}
        </div>
        <small>JPG, PNG or WebP. Max 5 MB.</small>
        {error && <p role="alert" className="ob-field-error">{error}</p>}
      </div>
    </section>
  );
}
