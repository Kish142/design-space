import { NavLink } from "react-router";
import { modules, designPath } from "../designs/registry";

export function DesignNavigator() {
  return (
    <nav className="ds-nav" aria-label="Design modules">
      <h2>Designs</h2>
      {modules.map((module) => (
        <details key={module.id} open={module.id === "onboarding"}>
          <summary>{module.title}</summary>
          {module.pages.length ? module.pages.map((page) => (
            <NavLink key={page.id} to={designPath(module.id, page.id)}>
              {page.title}
              {page.variants && page.variants.length > 1 ? <small>{page.variants.length} variants</small> : !page.component && !page.variants?.length ? <small>Planned</small> : null}
            </NavLink>
          )) : <p>No pages yet</p>}
        </details>
      ))}
    </nav>
  );
}
