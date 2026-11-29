import { requestsApi } from "../../api/requests.api.js";
import { notificationsApi } from "../../api/notifications.api.js";
import { authService } from "../../services/auth.service.js";
import { escapeHtml } from "../../utils/dom.js";

function date(value) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "Unknown date" : parsed.toLocaleDateString();
}
function statusCount(items, status) {
  return items.filter(item => String(item.status).toLowerCase() === status).length;
}
export function render() {
  const user = authService.getCurrentUser();
  return `<section class="page-heading"><h1>Welcome, ${escapeHtml(user?.fullName || "Citizen")}</h1><p>Your personal space for requesting and tracking humanitarian assistance.</p></section>
    <section class="citizen-grid citizen-grid--dashboard">
      <article class="panel"><h2>Total requests</h2><p class="dashboard-number" id="request-count">…</p><p class="muted">Requests submitted by you</p><a class="button" href="#/citizen/requests">View my requests</a></article>
      <article class="panel"><h2>Notifications</h2><p class="dashboard-number" id="notification-count">…</p><p class="muted">Updates about your requests</p><a class="button button--secondary" href="#/citizen/notifications">View notifications</a></article>
    </section>
    <section class="panel"><div class="request-card__top"><h2>Request status</h2><a href="#/citizen/requests/new">+ New request</a></div>
      <div class="status-summary"><div><strong id="submitted-count">…</strong><span>Submitted</span></div><div><strong id="review-count">…</strong><span>Under review</span></div><div><strong id="progress-count">…</strong><span>In progress</span></div><div><strong id="completed-count">…</strong><span>Completed</span></div></div>
    </section>
    <section class="panel"><div class="request-card__top"><h2>Recent requests</h2><a href="#/citizen/requests">See all</a></div><div id="recent-requests"><p class="muted">Loading your requests…</p></div></section>
    <section class="quick-links"><a class="button button--secondary" href="#/citizen/profile">My profile</a><a class="button button--secondary" href="#/citizen/notifications">Contact and notification settings</a></section>`;
}
export async function init() {
  if (typeof document === "undefined") return;
  const recent = document.querySelector("#recent-requests");
  try {
    const [requestData, notificationData] = await Promise.all([
      requestsApi.getMyRequests(), notificationsApi.getMine()
    ]);
    const requests = Array.isArray(requestData) ? requestData : [];
    const notifications = Array.isArray(notificationData) ? notificationData : [];
    document.querySelector("#request-count").textContent = requests.length;
    document.querySelector("#notification-count").textContent = notifications.length;
    document.querySelector("#submitted-count").textContent = statusCount(requests, "submitted");
    document.querySelector("#review-count").textContent = statusCount(requests, "underreview");
    document.querySelector("#progress-count").textContent = statusCount(requests, "inprogress");
    document.querySelector("#completed-count").textContent = statusCount(requests, "completed");
    recent.innerHTML = requests.length ? `<div class="request-list">${requests.slice(0, 4).map(item => `<article class="request-card">
      <div class="request-card__top"><h3>${escapeHtml(item.title)}</h3><span class="status-pill">${escapeHtml(item.status)}</span></div>
      <p>${escapeHtml(item.description)}</p><small>Submitted ${escapeHtml(date(item.createdAt))}</small>
      <p><a href="#/citizen/requests/${encodeURIComponent(item.id)}">View request</a></p></article>`).join("")}</div>` :
      '<p class="empty-state">No requests submitted yet. <a href="#/citizen/requests/new">Create your first request</a>.</p>';
  } catch (error) {
    recent.innerHTML = `<div class="error-message">${escapeHtml(error.message)}</div>`;
  }
}
export function destroy() {}
