import "./app-loader.css";

/** Generic indeterminate app loading screen. */
export function AppLoader() {
  return (
    <div className="rk-app-loader" role="status"
      data-design-id="app-loader" data-design-name="Application loader"
      data-design-tokens="--loader-background --loader-dot-color --text-secondary">
      <div className="rk-app-loader-content">
        <div className="rk-app-loader-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="rk-app-loader-label">Loading...</p>
      </div>
    </div>
  );
}
