import { authService } from "../../services/auth.service.js";
import { escapeHtml } from "../../utils/dom.js";

export function navbar() {
  const user = authService.getCurrentUser();
  const citizenLinks = user?.role === "Citizen" ? `
    <a href="#/citizen/dashboard">Dashboard</a>
    <a href="#/citizen/requests">My requests</a>
    <a href="#/citizen/notifications">Notifications</a>
    <a href="#/citizen/profile">Profile</a>` : "";
  return `<header class="site-header"><a href="#/" class="site-brand">Humanitarian Platform</a>
    <nav aria-label="Main navigation">${user ? `${citizenLinks}<span class="nav-user">${escapeHtml(user.fullName || user.role)}</span><a href="#/logout" data-logout>Log out</a>` : `<a href="#/login">Log in</a>`}</nav></header>`;
}
