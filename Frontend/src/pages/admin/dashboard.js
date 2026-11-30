import { reportsApi } from "../../api/reports.api.js";
import { escapeHtml } from "../../utils/dom.js";

const number = value => value == null ? "Unavailable" : Number(value).toLocaleString();
function metric(label, value, note) {
  return `<article class="metric-card"><span class="metric-label">${escapeHtml(label)}</span><strong>${escapeHtml(number(value))}</strong><small>${escapeHtml(note)}</small></article>`;
}
export function render() {
  return `<section class="page-heading"><div><h1>System administration</h1><p>Platform-wide operational indicators from the reporting service.</p></div><a class="button button--secondary" href="#/admin/users">Manage user roles</a></section>
    <div id="admin-overview"><div class="loader"><span class="loader__indicator"></span>Loading system overview…</div></div>`;
}
export async function init() {
  const host = document.querySelector("#admin-overview");
  try {
    const data = await reportsApi.getOverview();
    host.innerHTML = `<section class="metric-grid">
      ${metric("Assistance requests",data.requests?.total,"All recorded requests")}
      ${metric("Awaiting review",data.requests?.pending,"Submitted or under review")}
      ${metric("Active crisis events",data.crises?.active,"Currently active")}
      ${metric("Active volunteers",data.volunteers?.active,"Volunteer records marked active")}
      ${metric("Open shelter spaces",data.shelters?.availableSpaces,"Capacity less current occupancy")}
      ${metric("Available resource units",data.resources?.availableUnits,"Across registered inventory")}
      ${metric("Low-stock resources",data.resources?.lowStockItems,"At or below reorder level")}
      ${metric("Received monetary donations",data.donations?.receivedMonetaryTotal == null ? null : Number(data.donations.receivedMonetaryTotal).toLocaleString(undefined,{maximumFractionDigits:2}),"Received monetary donations")}
    </section>
    <section class="panel"><div class="panel-heading-row"><div><h2>Request completion</h2><p>Calculated from the backend report.</p></div><strong class="panel-highlight">${escapeHtml(data.requests?.completionRatePercent ?? 0)}%</strong></div><div class="progress-track"><span style="width:${Math.max(0,Math.min(100,Number(data.requests?.completionRatePercent)||0))}%"></span></div><p class="muted">${escapeHtml(number(data.requests?.completed))} completed of ${escapeHtml(number(data.requests?.total))} total requests.</p></section>
    <section class="quick-links"><a class="button" href="#/coordinator/reports">Open operational reports</a><a class="button button--secondary" href="#/coordinator/audit">Review audit history</a><a class="button button--secondary" href="#/admin/users">Change a user role</a></section>
    <p class="muted data-timestamp">${data.generatedAtUtc ? `Report generated ${escapeHtml(new Date(data.generatedAtUtc).toLocaleString())}.` : "Live values supplied by the reporting API."}</p>`;
  } catch (error) {
    host.innerHTML = `<div class="error-message">${escapeHtml(error.message)}<p>Check the API connection and your administrator account permissions.</p></div>`;
  }
}
export function destroy() {}
