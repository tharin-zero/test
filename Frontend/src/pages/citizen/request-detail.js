import { requestsApi } from "../../api/requests.api.js";
import { escapeHtml } from "../../utils/dom.js";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleString();
}
export function render() {
  return `<section class="page-heading"><a href="#/citizen/requests">← My requests</a><h1>Request details</h1></section>
    <section id="request-detail" class="panel"><p class="muted">Loading request details…</p></section>`;
}
export async function init(params = {}) {
  if (typeof document === "undefined") return;
  const host = document.querySelector("#request-detail");
  if (!params.id || !/^[0-9a-f-]{36}$/i.test(params.id)) {
    host.innerHTML = '<div class="error-message">The request ID is invalid.</div>';
    return;
  }
  try {
    const item = await requestsApi.getById(params.id);
    host.innerHTML = `<div class="request-card__top"><h2>${escapeHtml(item.title)}</h2><span class="status-pill status-pill--${String(item.status).toLowerCase().replace(/[^a-z]+/g, "-")}">${escapeHtml(item.status)}</span></div>
      <p>${escapeHtml(item.description)}</p><dl class="detail-grid">
        <div><dt>Urgency</dt><dd>${escapeHtml(item.urgency)}</dd></div><div><dt>Aid needed</dt><dd>${escapeHtml(item.aidNeeded)}</dd></div>
        <div><dt>People affected</dt><dd>${escapeHtml(item.peopleAffected)}</dd></div><div><dt>Latitude</dt><dd>${escapeHtml(item.latitude)}</dd></div>
        <div><dt>Longitude</dt><dd>${escapeHtml(item.longitude)}</dd></div><div><dt>Submitted</dt><dd>${escapeHtml(formatDate(item.createdAt))}</dd></div>
      </dl><p class="muted">Request updates will appear in your notifications.</p>`;
  } catch (error) {
    host.innerHTML = `<div class="error-message">${escapeHtml(error.message)}</div><p><a href="#/citizen/requests">Return to your requests</a></p>`;
  }
}
export function destroy() {}
