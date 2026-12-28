import { useRef, useState } from "react";

import { LOCATIONS } from "../shared/locations";
import { useMarkup } from "../shared/useMarkup";

/** The hidden field counts, not the visible text. Text that isn't chosen from the list is cleared. */
export function LocationField() {
  const { cx, data } = useMarkup();
  const inputRef = useRef<HTMLInputElement>(null);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [results, setResults] = useState<string[] | null>(null);

  const search = (text: string) => {
    window.clearTimeout(timer.current);
    if (hiddenRef.current) hiddenRef.current.value = "";
    if (!text.trim()) return setResults(null);
    timer.current = window.setTimeout(
      () => setResults(LOCATIONS.filter((city) => city.toLowerCase().includes(text.toLowerCase()))),
      400,
    );
  };

  const choose = (city: string) => {
    if (inputRef.current) inputRef.current.value = city;
    if (hiddenRef.current) hiddenRef.current.value = JSON.stringify({ name: city });
    setResults(null);
  };

  return (
    <li className={cx("lv-question", "application-question")}>
      <label htmlFor="location-input" className={cx("lv-label", "application-label")}>
        Current location
      </label>
      <div className={cx("lv-field", "application-field")}>
        <input
          ref={inputRef}
          id="location-input"
          name="location"
          type="text"
          maxLength={100}
          autoComplete="off"
          className={cx("", "location-input")}
          {...data({ "data-qa": "location-input" })}
          onChange={(event) => search(event.target.value)}
          onBlur={(event) => {
            window.clearTimeout(timer.current);
            setResults(null);
            if (!hiddenRef.current?.value) event.target.value = "";
          }}
        />
        <input ref={hiddenRef} id="selected-location" type="hidden" name="selectedLocation" />
        {results && (
          <div className={cx("lv-dropdown", "dropdown-container")}>
            <div className={cx("", "dropdown-results")}>
              {results.map((city) => (
                <div
                  key={city}
                  className={cx("", "dropdown-location")}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(city)}
                >
                  {city}
                </div>
              ))}
            </div>
            {results.length === 0 && (
              <div className={cx("lv-muted", "dropdown-no-results")}>No location found.</div>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
