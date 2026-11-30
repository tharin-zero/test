import { authService } from "../../services/auth.service.js";
import { escapeHtml } from "../../utils/dom.js";

export function navbar() {
  const user = authService.getCurrentUser();
  const coordinatorLinks = ["Coordinator", "Admin"].includes(user?.role) ? `
    <a href="#/coordinator/dashboard">Coordination</a>
    <a href="#/coordinator/crises">Crisis events</a>
    <a href="#/coordinator/requests">Requests</a>
    <a href="#/coordinator/resources">Resources</a>
    <a href="#/coordinator/shelters">Shelters</a>
    <a href="#/coordinator/volunteers">Volunteers</a>
    <a href="#/coordinator/assignments">Assignments</a>
    <a href="#/coordinator/audit">Audit</a>` : "";
  const volunteerLinks = user?.role === "Volunteer" ? `
    <a href="#/volunteer/dashboard">Dashboard</a>
    <a href="#/volunteer/profile">Profile</a>
    <a href="#/volunteer/availability">Availability</a>
    <a href="#/volunteer/assignments">Assignments</a>` : "";
  const citizenLinks = user?.role === "Citizen" ? `
    <a href="#/citizen/dashboard">Dashboard</a>
    <a href="#/citizen/requests">My requests</a>
    <a href="#/citizen/notifications">Notifications</a>
    <a href="#/citizen/profile">Profile</a>` : "";
  return `<header class="site-header"><a href="#/" class="site-brand">Humanitarian Platform</a>
    <nav aria-label="Main navigation">${user ? `${citizenLinks}${volunteerLinks}${coordinatorLinks}<span class="nav-user">${escapeHtml(user.fullName || user.role)}</span><a href="#/logout" data-logout>Log out</a>` : `<a href="#/login">Log in</a>`}</nav></header>`;
}
