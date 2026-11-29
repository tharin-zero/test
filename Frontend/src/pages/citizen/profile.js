import { authService } from "../../services/auth.service.js";
import { escapeHtml } from "../../utils/dom.js";

export function render() {
  const user = authService.getCurrentUser() || {};
  return `<section class="page-heading"><h1>My profile</h1><p>Your account information.</p></section>
    <section class="panel profile-panel"><dl class="profile-list">
      <div><dt>Full name</dt><dd>${escapeHtml(user.fullName || "Not available")}</dd></div>
      <div><dt>Email address</dt><dd>${escapeHtml(user.email || "Not available")}</dd></div>
      <div><dt>Account role</dt><dd>${escapeHtml(user.role || "Citizen")}</dd></div>
      <div><dt>Account ID</dt><dd>${escapeHtml(user.id || "Not available")}</dd></div>
    </dl>
    <p class="muted">The current backend does not provide a profile-edit endpoint. You can manage your phone number and notification preferences below.</p>
    <a class="button" href="#/citizen/notifications">Manage contact and notification settings</a></section>`;
}
export function init() {}
export function destroy() {}
