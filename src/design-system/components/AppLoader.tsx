import "./app-loader.css";

/** Generic indeterminate overlay. Mount inside a positioned application container. */
export function AppLoader() {
  return (
    <div className="rk-app-loader" role="status"
      data-design-id="app-loader" data-design-name="Application loader"
      data-design-tokens="--loader-background --loader-blur --loader-dot-color --text-primary">
      <div className="rk-app-loader-content">
        <p className="rk-app-loader-label">Loading...</p>
        <div className="rk-app-loader-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
