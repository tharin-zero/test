import { requestsApi } from "../../api/requests.api.js";
import { notificationsApi } from "../../api/notifications.api.js";
import { authService } from "../../services/auth.service.js";
import { escapeHtml } from "../../utils/dom.js";

function date(value) { return value ? new Date(value).toLocaleDateString() : "Unknown"; }
export function render() {
  const user = authService.getCurrentUser();
  return `<section class="page-heading"><h1>Welcome, ${escapeHtml(user?.fullName || "Citizen")}</h1><p>Your personal space for requesting and tracking humanitarian assistance.</p></section>
    <section class="citizen-grid citizen-grid--dashboard">
      <article class="panel"><h2>Assistance requests</h2><p class="dashboard-number" id="request-count">…</p><p class="muted">Requests submitted by you</p><a class="button" href="#/citizen/requests">Manage my requests</a></article>
      <article class="panel"><h2>Notifications</h2><p class="dashboard-number" id="notification-count">…</p><p class="muted">Updates about your requests</p><a class="button button--secondary" href="#/citizen/requests">View updates</a></article>
    </section>
    <section class="panel"><h2>Recent requests</h2><div id="recent-requests"><p class="muted">Loading your requests…</p></div></section>`;
}
export async function init() {
  if (typeof document === "undefined") return;
  const recent = document.querySelector("#recent-requests");
  try {
    const [requestData, notificationData] = await Promise.all([
      requestsApi.getMyRequests(),
      notificationsApi.getMine().catch(() => [])
    ]);
    const requests = Array.isArray(requestData) ? requestData : [];
    const notifications = Array.isArray(notificationData) ? notificationData : [];
    document.querySelector("#request-count").textContent = requests.length;
    document.querySelector("#notification-count").textContent = notifications.length;
    recent.innerHTML = requests.length ? `<div class="request-list">${requests.slice(0, 4).map(item => `<article class="request-card"><div class="request-card__top"><h3>${escapeHtml(item.title)}</h3><span class="status-pill">${escapeHtml(item.status)}</span></div><p>${escapeHtml(item.description)}</p><small>Submitted ${date(item.createdAt)}</small></article>`).join("")}</div>` : '<p class="empty-state">No requests submitted yet. <a href="#/citizen/requests">Create your first request</a>.</p>';
  } catch (error) {
    recent.innerHTML = `<div class="error-message">${escapeHtml(error.message)}</div>`;
  }
}
export function destroy() {}
