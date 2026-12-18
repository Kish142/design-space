import { Bell, CalendarDays, ChevronDown, Search } from "lucide-react";

export function ApplicationHeader() {
  return (
    <header className="app-shell-header" data-design-id="app-header" data-design-name="Application header" data-design-tokens="--surface-page">
      <div className="app-shell-search" data-design-id="app-search" data-design-name="Global search preview" data-design-tokens="--surface-input --border-strong --text-secondary">
        <Search size={18} strokeWidth={1.8} aria-hidden="true" />
        <span>Search resumes, applications, preparation...</span>
        <kbd>⌘ K</kbd>
      </div>
      <div className="app-shell-header-actions">
        <div className="app-shell-date" data-design-id="app-date" data-design-name="Date selector preview" data-design-tokens="--surface-card --secondary-400 --primary-300 --primary --text-secondary">
          <span className="app-shell-date-icon" data-design-id="app-date-icon" data-design-name="Calendar icon tile" data-design-tokens="--primary-300 --primary">
            <CalendarDays size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="app-shell-date-copy" data-design-id="app-date-copy" data-design-name="Stacked date">
            <small>Thursday</small>
            <strong>29 October</strong>
          </span>
          <ChevronDown size={14} aria-hidden="true" />
        </div>
        <span className="app-shell-divider" aria-hidden="true" />
        <div className="app-shell-notification" data-design-id="app-notification" data-design-name="Notification preview" data-design-tokens="--surface-muted --primary --success">
          <Bell size={19} strokeWidth={1.8} aria-hidden="true" />
          <span className="app-shell-notification-dot" aria-label="Unread notification" />
        </div>
        <span className="app-shell-divider" aria-hidden="true" />
        <div className="app-shell-account" data-design-id="app-account" data-design-name="Account menu preview" data-design-tokens="--secondary-200 --secondary --text-primary --surface-warm-ivory --border-warm-ivory --text-warm-neutral">
          <span className="app-shell-avatar" aria-hidden="true">AM</span>
          <div className="app-shell-account-copy">
            <strong>Alex Morgan</strong>
            <small className="app-shell-plan" data-design-id="app-plan" data-design-name="Subscription plan" data-design-tokens="--surface-warm-ivory --border-warm-ivory --text-warm-neutral">Free Plan</small>
          </div>
          <ChevronDown size={14} aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
