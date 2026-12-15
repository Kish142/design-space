import { useState } from "react";
import { useNavigate } from "react-router";
import { Info, UserRound, MapPin } from "lucide-react";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { OnboardingStepHeader } from "../../components/OnboardingStepHeader";
import { OnboardingFooter } from "../../components/OnboardingFooter";
import { ProfilePhoto } from "../../components/ProfilePhoto";
import { TextField, PhoneField } from "../../../../design-system/forms/FormControls";
import "./personal-information.css";

// Preview data only; no production account or API is accessed.
const initial = { name: "Alex Morgan", country: "", city: "", phone: "", code: "+91" };
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countries = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").flatMap((a) =>
  Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").map((b) => a + b)
).map((code) => ({ code, name: regionNames.of(code) ?? code }))
  .filter(({ code, name }) => name !== code && !["ZZ", "QO", "EU", "UN", "XA", "XB"].includes(code))
  .sort((a, b) => a.name.localeCompare(b.name));
let draft = { ...initial };
let draftPhoto = "";
const accountEmail = "alex.morgan@example.com";

export function PersonalInformationPage() { return <PersonalInformation variant="a" />; }
export function PersonalInformationDesignB() { return <PersonalInformation variant="b" />; }

function PersonalInformation({ variant }: { variant: "a" | "b" }) {
  const cards = variant === "b";
  const [photo, setPhoto] = useState(draftPhoto);
  const navigate = useNavigate();
  const [values, setValues] = useState(() => ({ ...draft }));
  const [countryError, setCountryError] = useState("");
  function update(key: keyof typeof initial, value: string) {
    setValues((old) => { draft = { ...old, [key]: value }; return draft; });
    if (key === "country") setCountryError("");
  }
  return (
    <OnboardingLayout active={1}>
      <form className={cards ? "ob-personal ob-personal-b" : "ob-personal"} onSubmit={(event) => {
        event.preventDefault();
        if (!countries.some(({ name }) => name === values.country)) {
          setCountryError("Select a country from the list.");
          return;
        }
        navigate("/designs/onboarding/career-setup");
      }}>
        <OnboardingStepHeader step={1} title="Personal Information" description="Let's start with the personal details for your career profile." />
        <div className="ob-personal-body" data-design-id="personal-information-form" data-design-name="Centered form container">
          <div className={cards ? "ob-personal-grid" : "ob-personal-single"}>
            <div className={cards ? "ob-photo-card" : undefined} data-design-id="profile-photo-card">
              <ProfilePhoto card={cards} photo={photo} onPhotoChange={(value) => { draftPhoto = value; setPhoto(value); }} />
              {cards && <div className="ob-live-preview" data-design-id="live-profile-preview" data-design-tokens="--surface-green-soft --border-default --primary-300">
                <h3>PROFILE PREVIEW</h3>
                <div className="ob-preview-tile">
                  <div className="ob-preview-avatar">{photo ? <img src={photo} alt="" /> : values.name.trim() ? values.name.trim().split(/\s+/).filter((_, i, a) => i === 0 || i === a.length - 1).map(v => v[0]).join("").toUpperCase() : <UserRound size={24} />}</div>
                  <div className="ob-preview-copy"><strong>{values.name.trim() || "Your name"}</strong><span>{accountEmail}</span></div>
                </div>
                <small>A preview of your ResKit profile.</small>
              </div>}
            </div>
          <div className="ob-personal-fields" data-design-id="personal-information-fields">
            {cards && <h2 className="ob-details-heading"><span><UserRound size={20} /></span>Your Details</h2>}
            <TextField id="ob-name" label="Full name" required autoComplete="name" value={values.name} onChange={e => update("name", e.target.value)} placeholder="Enter full name" designId="full-name-input" />
            <TextField id="ob-email" label="Email address" type="email" locked value={accountEmail} help="This email is linked to your ResKit account." designId="email-input" />
            <PhoneField id="ob-phone" optional code={values.code} value={values.phone} codes={["+91", "+1", "+44", "+61", "+65", "+971", "+49", "+33", "+81", "+86", "+27", "+64", "+353", "+966"]} onCodeChange={value => update("code", value)} onChange={value => update("phone", value)} />
            {cards && <h2 className="ob-location-heading"><span><MapPin size={20} /></span>Location</h2>}
            <div className="ob-location-row">
              <div>
                <TextField id="ob-country" label="Country" list="ob-countries" required autoComplete="country-name" placeholder="Select country" value={values.country} onChange={e => update("country", e.target.value)} error={countryError} designId="country-input" />
                <datalist id="ob-countries">{countries.map(({ code, name }) => <option key={code} value={name} />)}</datalist>
              </div>
              <TextField id="ob-city" label="City" optional autoComplete="address-level2" value={values.city} onChange={e => update("city", e.target.value)} placeholder="Enter city" designId="city-input" />
            </div>
          </div>
          </div>
          </div>
          {cards ? <p className="ob-info-chip" data-design-id="profile-edit-note" data-design-tokens="--info-300 --info-100"><Info size={16} aria-hidden="true" /><span>You can update these details anytime from <strong>My Profile</strong>.</span></p> : <p className="ob-personal-note" data-design-id="profile-edit-note" data-design-tokens="--text-muted">You can always update these details from My Profile.</p>}
        </div>
        <OnboardingFooter backTo="/designs/onboarding/welcome" />
      </form>
    </OnboardingLayout>
  );
}
