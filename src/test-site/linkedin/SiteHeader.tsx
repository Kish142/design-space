import {
  Bell,
  BriefcaseBusiness,
  House,
  MessageSquareMore,
  Search,
  UsersRound,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";

const NAV = [
  [House, "Home"],
  [UsersRound, "My Network"],
  [BriefcaseBusiness, "Jobs"],
  [MessageSquareMore, "Messaging"],
  [Bell, "Notifications"],
] as const;

export function SiteHeader() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  return (
    <header className="ln-header">
      <div className="ln-header__inner">
        <Link to="/linkedin/jobs/search" className="ln-logo" aria-label="Test Jobs home">
          tj
        </Link>
        <form
          key={params.get("keywords")}
          className="ln-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const keywords = String(new FormData(event.currentTarget).get("keywords")).trim();
            navigate(`/linkedin/jobs/search?${new URLSearchParams(keywords ? { keywords } : {})}`);
          }}
        >
          <Search size={16} aria-hidden />
          <input
            name="keywords"
            aria-label="Search by title, skill or company"
            placeholder="Title, skill or company"
            defaultValue={params.get("keywords") ?? ""}
          />
        </form>
        <nav className="ln-nav" aria-label="Primary">
          {NAV.map(([Icon, label]) => (
            <Link
              key={label}
              to="/linkedin/jobs/search"
              aria-current={label === "Jobs" ? "page" : undefined}
            >
              <Icon size={22} aria-hidden />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
