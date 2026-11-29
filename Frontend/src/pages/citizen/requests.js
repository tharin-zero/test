import { requestsApi } from "../../api/requests.api.js";
import { crisisApi } from "../../api/crisis.api.js";
import { notificationsApi } from "../../api/notifications.api.js";
import { escapeHtml } from "../../utils/dom.js";
import { showToast } from "../../components/feedback/toast.js";

const aidTypes = ["Food", "Water", "Medicine", "Clothing", "Shelter", "Hygiene", "Other"];
let requests = [];
let crises = [];
let notifications = [];
let selectedRequestId = null;

function date(value) {
  return value ? new Date(value).toLocaleString() : "Unknown";
}
function statusClass(status) {
  return String(status || "").toLowerCase().replace(/[^a-z]+/g, "-");
}
function renderRows() {
  if (!requests.length) return '<p class="empty-state">You have not submitted any assistance requests yet.</p>';
  return `<div class="request-list">${requests.map((item) => `
    <article class="request-card">
      <div class="request-card__top"><h3>${escapeHtml(item.title)}</h3><span class="status-pill status-pill--${statusClass(item.status)}">${escapeHtml(item.status)}</span></div>
      <p>${escapeHtml(item.description)}</p>
      <div class="request-meta"><span>Aid: ${escapeHtml(item.aidNeeded)}</span><span>People: ${escapeHtml(item.peopleAffected)}</span><span>${date(item.createdAt)}</span></div>
      <button class="button button--secondary" type="button" data-view-request="${escapeHtml(item.id)}">View details</button>
    </article>`).join("")}</div>`;
}
function renderCrises() {
  const active = crises.filter((item) => item.isActive);
  return active.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)} (${escapeHtml(item.type)})</option>`).join("");
}
function renderNotifications() {
  if (!notifications.length) return '<p class="muted">No notifications yet.</p>';
  return `<ul class="notification-list">${notifications.slice(0, 5).map((item) => `<li><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.message)}</p><small>${date(item.createdAt)}</small></li>`).join("")}</ul>`;
}
function renderDetail(item, allocations = []) {
  return `<section class="detail-panel"><div class="request-card__top"><h2>${escapeHtml(item.title)}</h2><button type="button" class="button button--secondary" data-close-detail>Close</button></div>
    <p>${escapeHtml(item.description)}</p><dl class="detail-grid">
      <div><dt>Status</dt><dd>${escapeHtml(item.status)}</dd></div><div><dt>Urgency</dt><dd>${escapeHtml(item.urgency)}</dd></div>
      <div><dt>Aid needed</dt><dd>${escapeHtml(item.aidNeeded)}</dd></div><div><dt>People affected</dt><dd>${escapeHtml(item.peopleAffected)}</dd></div>
      <div><dt>Latitude</dt><dd>${escapeHtml(item.latitude)}</dd></div><div><dt>Longitude</dt><dd>${escapeHtml(item.longitude)}</dd></div>
      <div><dt>Submitted</dt><dd>${date(item.createdAt)}</dd></div>
    </dl>
    <h3>Allocations</h3>${allocations.length ? `<ul>${allocations.map((a) => `<li>${escapeHtml(JSON.stringify(a))}</li>`).join("")}</ul>` : '<p class="muted">No allocations have been recorded for this request.</p>'}
  </section>`;
}

export function render() {
  return `<section class="page-heading"><h1>My assistance requests</h1><p>Submit a request for help and follow its progress.</p></section>
    <section class="citizen-grid">
      <div class="panel"><h2>Submit an assistance request</h2>
        <form id="request-form">
          <label class="form-field"><span>Request title</span><input name="title" maxlength="150" required></label>
          <label class="form-field"><span>Description</span><textarea name="description" rows="4" maxlength="2000" required></textarea></label>
          <label class="form-field"><span>Type of aid needed</span><select name="aidNeeded" required>${aidTypes.map((v, i) => `<option value="${i}">${v}</option>`).join("")}</select></label>
          <label class="form-field"><span>People affected</span><input name="peopleAffected" type="number" min="1" max="100000" value="1" required></label>
          <label class="form-field"><span>Active crisis</span><select name="crisisEventID" required><option value="">Choose a crisis</option>${renderCrises()}</select></label>
          <div class="form-row"><label class="form-field"><span>Latitude</span><input name="latitude" type="number" min="-90" max="90" step="any" required></label>
          <label class="form-field"><span>Longitude</span><input name="longitude" type="number" min="-180" max="180" step="any" required></label></div>
          <p class="muted">Enter the coordinates of the location where assistance is needed.</p>
          <div id="request-error" role="alert"></div><button class="button" type="submit" ${crises.some(c => c.isActive) ? "" : "disabled"}>Submit request</button>
        </form>
        ${crises.length && !crises.some(c => c.isActive) ? '<p class="muted">There are no active crises available for a new request.</p>' : ""}
      </div>
      <aside class="panel"><h2>Recent notifications</h2><div id="citizen-notifications">${renderNotifications()}</div></aside>
    </section>
    <section class="panel request-results"><h2>Your requests</h2><div id="request-list">${renderRows()}</div></section>
    <div id="request-detail"></div>`;
}

export async function init() {
  const list = document.querySelector("#request-list");
  const error = document.querySelector("#request-error");
  try {
    const [requestData, crisisData, notificationData] = await Promise.all([
      requestsApi.getMyRequests(),
      crisisApi.getAll().catch(() => []),
      notificationsApi.getMine().catch(() => [])
    ]);
    requests = Array.isArray(requestData) ? requestData : [];
    crises = Array.isArray(crisisData) ? crisisData : [];
    notifications = Array.isArray(notificationData) ? notificationData : [];
    list.innerHTML = renderRows();
    document.querySelector("#citizen-notifications").innerHTML = renderNotifications();
    const crisisSelect = document.querySelector('[name="crisisEventID"]');
    crisisSelect.innerHTML = '<option value="">Choose a crisis</option>' + renderCrises();
    document.querySelector('#request-form button[type="submit"]').disabled = !crises.some(c => c.isActive);
  } catch (exception) {
    list.innerHTML = `<div class="error-message">${escapeHtml(exception.message)}</div>`;
  }

  document.querySelector("#request-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    button.disabled = true;
    error.innerHTML = "";
    const dto = {
      title: data.get("title").trim(),
      description: data.get("description").trim(),
      aidNeeded: Number(data.get("aidNeeded")),
      peopleAffected: Number(data.get("peopleAffected")),
      latitude: Number(data.get("latitude")),
      longitude: Number(data.get("longitude")),
      crisisEventID: data.get("crisisEventID")
    };
    try {
      const created = await requestsApi.create(dto);
      requests.unshift(created);
      list.innerHTML = renderRows();
      form.reset();
      showToast("Your assistance request has been submitted.", "success");
    } catch (exception) {
      error.innerHTML = `<div class="error-message">${escapeHtml(exception.message)}</div>`;
    } finally {
      button.disabled = !crises.some(c => c.isActive);
    }
  });

  list.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-view-request]");
    if (!button) return;
    selectedRequestId = button.dataset.viewRequest;
    const detailHost = document.querySelector("#request-detail");
    detailHost.innerHTML = '<div class="loader">Loading request details…</div>';
    try {
      const [item, allocations] = await Promise.all([
        requestsApi.getById(selectedRequestId),
        requestsApi.getAllocations(selectedRequestId).catch(() => [])
      ]);
      detailHost.innerHTML = renderDetail(item, Array.isArray(allocations) ? allocations : []);
      detailHost.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (exception) {
      detailHost.innerHTML = `<div class="error-message">${escapeHtml(exception.message)}</div>`;
    }
  });
  document.querySelector("#request-detail")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-detail]")) document.querySelector("#request-detail").innerHTML = "";
  });
}

export function destroy() {
  requests = [];
  crises = [];
  notifications = [];
  selectedRequestId = null;
}
