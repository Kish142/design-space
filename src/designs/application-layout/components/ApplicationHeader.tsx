import { Bell, CalendarDays, ChevronDown, Search } from "lucide-react";

export function ApplicationHeader() {
  return (
    <header className="app-shell-header" data-design-id="app-header" data-design-name="Application header" data-design-tokens="--surface-page">
      <div className="app-shell-search" data-design-id="app-search" data-design-name="Global search preview" data-design-tokens="--surface-input --border-strong --text-secondary">
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        <span>Search resumes, applications, preparation...</span>
        <kbd>⌘ K</kbd>
      </div>
      <div className="app-shell-header-actions">
        <div className="app-shell-date" data-design-id="app-date" data-design-name="Date selector preview" data-design-tokens="--surface-tint --primary">
          <CalendarDays size={20} strokeWidth={1.8} aria-hidden="true" />
          <span>Thursday, 29 Oct</span>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
        <span className="app-shell-divider" aria-hidden="true" />
        <div className="app-shell-notification" data-design-id="app-notification" data-design-name="Notification preview" data-design-tokens="--surface-muted --primary --success">
          <Bell size={21} strokeWidth={1.8} aria-hidden="true" />
          <span className="app-shell-notification-dot" aria-label="Unread notification" />
        </div>
        <span className="app-shell-divider" aria-hidden="true" />
        <div className="app-shell-account" data-design-id="app-account" data-design-name="Account menu preview" data-design-tokens="--secondary-200 --secondary --text-primary --warning-100">
          <span className="app-shell-avatar" aria-hidden="true">AM</span>
          <div className="app-shell-account-copy">
            <strong>Alex Morgan</strong>
            <small>Free Plan</small>
          </div>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
