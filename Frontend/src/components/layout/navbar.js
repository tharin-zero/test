import { sessionService } from "../../services/session.service.js";
import { escapeHtml } from "../../utils/dom.js";

const titles = [
  ["/citizen/dashboard","Dashboard"],["/citizen/requests/new","New assistance request"],["/citizen/requests","My requests"],["/citizen/notifications","Notifications"],["/citizen/profile","My profile"],
  ["/volunteer/dashboard","Dashboard"],["/volunteer/assignments","My assignments"],["/volunteer/availability","Availability"],["/volunteer/profile","My profile"],
  ["/admin/dashboard","Administration"],["/admin/users","User management"],
  ["/coordinator/dashboard","Operations overview"],["/coordinator/crises","Crisis events"],["/coordinator/requests","Assistance requests"],["/coordinator/ai-review","AI review"],["/coordinator/duplicates","Duplicate review"],["/coordinator/resources","Resource management"],["/coordinator/shelters","Shelter management"],["/coordinator/volunteers","Volunteer management"],["/coordinator/assignments","Assignments"],["/coordinator/reports","Operational reports"],["/coordinator/decision-support","Decision support"],["/coordinator/audit","Audit history"]
];
function pageTitle() {
  const path = (window.location.hash.replace(/^#/, "").split("?")[0] || "/").replace(/\/$/, "") || "/";
  const match = titles.find(([route]) => path === route || path.startsWith(route + "/"));
  return match?.[1] || "Workspace";
}
export function navbar() {
  const user = sessionService.getUser();
  if (!user) return `<header class="public-header"><a class="public-brand" href="#/"><span class="brand-mark">H</span>ReliefLink</a><a class="button button--primary" href="#/login">Sign in</a></header>`;
  const initials = (user.fullName || user.role || "U").split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
  const title = pageTitle();
  return `<header class="topbar">
    <div class="topbar-heading"><span class="topbar-eyebrow">HUMANITARIAN RESPONSE PLATFORM</span><h1>${escapeHtml(title)}</h1></div>
    <div class="topbar-actions">
      <span class="topbar-date">${escapeHtml(new Intl.DateTimeFormat(undefined,{weekday:"short",month:"short",day:"numeric"}).format(new Date()))}</span>
      <div class="topbar-profile"><span class="avatar avatar--small">${escapeHtml(initials)}</span><span><strong>${escapeHtml(user.fullName || "Platform user")}</strong><small>${escapeHtml(user.role)}</small></span></div>
    </div>
  </header>`;
}
