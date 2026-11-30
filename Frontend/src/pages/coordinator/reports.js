import { reportsApi } from "../../api/reports.api.js";
import { escapeHtml } from "../../utils/dom.js";

const fmt = value => value == null ? "Unavailable" : Number(value).toLocaleString();
const dateText = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? "Unknown" : d.toLocaleDateString(); };
function metric(label,value,note="") { return `<article class="metric-card"><span class="metric-label">${escapeHtml(label)}</span><strong>${escapeHtml(fmt(value))}</strong>${note ? `<small>${escapeHtml(note)}</small>` : ""}</article>`; }
function barList(rows,labelKey,valueKey) {
  if (!rows.length) return '<p class="empty-state">No report rows were returned for this selection.</p>';
  const max = Math.max(1,...rows.map(row=>Number(row[valueKey])||0));
  return `<div class="bar-list">${rows.map(row=>{const value=Number(row[valueKey])||0;return `<div class="bar-row"><div class="bar-row-heading"><span>${escapeHtml(row[labelKey] ?? "Unspecified")}</span><strong>${fmt(value)}</strong></div><div class="bar-track"><span style="width:${Math.max(0,Math.min(100,value/max*100))}%"></span></div></div>`;}).join("")}</div>`;
}
export function render() {
  return `<section class="page-heading"><div><h1>Reports and decision support</h1><p>Operational summaries generated from current backend records. Filters apply to the request report.</p></div></section>
    <section class="panel"><div class="panel-heading-row"><div><h2>Request report filters</h2><p>Choose an optional date range.</p></div></div><form id="report-filter" class="filter-form"><div class="form-field"><label for="report-from">From date</label><input id="report-from" name="from" type="date"></div><div class="form-field"><label for="report-to">To date</label><input id="report-to" name="to" type="date"></div><div class="form-actions"><button class="button" type="submit">Apply filters</button><button class="button button--secondary" id="report-reset" type="button">Clear</button></div></form><div id="report-filter-error"></div></section>
    <div id="reports-workspace"><div class="loader"><span class="loader__indicator"></span>Loading reports…</div></div>`;
}
export async function init() {
  const host=document.querySelector("#reports-workspace");
  const form=document.querySelector("#report-filter");
  const error=document.querySelector("#report-filter-error");
  async function load(filters={}) {
    host.innerHTML='<div class="loader"><span class="loader__indicator"></span>Refreshing reports…</div>';
    const results=await Promise.allSettled([reportsApi.getOverview(),reportsApi.getRequestSummary(filters),reportsApi.getResourceReport(),reportsApi.getVolunteerReport()]);
    const [overviewR,requestsR,resourcesR,volunteersR]=results;
    if(results.every(x=>x.status==="rejected")) {
      host.innerHTML=`<div class="error-message">${escapeHtml(results.map(x=>x.reason?.message).join(" "))}</div>`;return;
    }
    const overview=overviewR.status==="fulfilled"?overviewR.value:null;
    const requests=requestsR.status==="fulfilled"&&Array.isArray(requestsR.value)?requestsR.value:[];
    const resources=resourcesR.status==="fulfilled"&&Array.isArray(resourcesR.value)?resourcesR.value:[];
    const volunteers=volunteersR.status==="fulfilled"&&Array.isArray(volunteersR.value)?volunteersR.value:[];
    const failures=results.map((r,i)=>r.status==="rejected"?["Overview","Request report","Resource report","Volunteer report"][i]+": "+r.reason.message:null).filter(Boolean);
    const byStatus=Object.groupBy ? Object.groupBy(requests,r=>r.status) : requests.reduce((acc,row)=>{(acc[row.status]??=[]).push(row);return acc;},{});
    const statusRows=Object.entries(byStatus).map(([status,rows])=>({status,count:rows.reduce((sum,row)=>sum+Number(row.count||0),0)}));
    const low=resources.filter(x=>x.isLowStock);
    host.innerHTML=`${failures.length?`<div class="alert">${escapeHtml(failures.join(" · "))}</div>`:""}
      ${overview?`<section class="metric-grid">${metric("All requests",overview.requests?.total)}${metric("Pending review",overview.requests?.pending)}${metric("Completed requests",overview.requests?.completed)}${metric("Active crises",overview.crises?.active)}${metric("Open shelter spaces",overview.shelters?.availableSpaces)}${metric("Low-stock resources",overview.resources?.lowStockItems)}${metric("Active volunteers",overview.volunteers?.active)}${metric("Received donations",overview.donations?.receivedMonetaryTotal,"Monetary total reported by backend")}</section>`:""}
      <div class="report-grid"><section class="panel"><h2>Requests by status</h2>${requestsR.status==="fulfilled"?barList(statusRows,"status","count"):'<p class="empty-state">Request report unavailable.</p>'}</section>
      <section class="panel"><h2>Requests by urgency</h2>${requestsR.status==="fulfilled"?barList(requests.reduce((acc,row)=>{const key=row.urgency||"Unspecified";const found=acc.find(x=>x.urgency===key);if(found)found.count+=Number(row.count||0);else acc.push({urgency:key,count:Number(row.count||0)});return acc;},[]),"urgency","count"):'<p class="empty-state">Request report unavailable.</p>'}</section></div>
      <section class="panel"><div class="panel-heading-row"><div><h2>Resource inventory</h2><p>Current stock and reorder indicators.</p></div><span class="status-pill ${low.length?"status-pill--pending":"status-pill--completed"}">${low.length} low-stock</span></div>
      ${resourcesR.status==="fulfilled"?(resources.length?`<div class="table-wrap"><table><thead><tr><th>Resource</th><th>Category</th><th>Available</th><th>Reorder level</th><th>Storage location</th><th>Status</th></tr></thead><tbody>${resources.map(r=>`<tr><td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.category)}</td><td>${escapeHtml(r.available)} ${escapeHtml(r.unit)}</td><td>${escapeHtml(r.reorderLevel)}</td><td>${escapeHtml(r.storageLocation||"Not specified")}</td><td><span class="status-pill ${r.isLowStock?"status-pill--pending":"status-pill--completed"}">${r.isLowStock?"Low stock":"In range"}</span></td></tr>`).join("")}</tbody></table></div>`:'<p class="empty-state">No resource records were returned.</p>'):'<p class="empty-state">Resource report unavailable.</p>'}</section>
      <section class="panel"><h2>Volunteer assignment summary</h2>${volunteersR.status==="fulfilled"?(volunteers.length?`<div class="table-wrap"><table><thead><tr><th>Volunteer ID</th><th>Status</th><th>Assignments</th><th>Completed</th><th>Verified</th></tr></thead><tbody>${volunteers.map(v=>`<tr><td>${escapeHtml(v.id)}</td><td>${escapeHtml(v.status)}</td><td>${escapeHtml(v.assignments)}</td><td>${escapeHtml(v.completedAssignments)}</td><td>${escapeHtml(v.verifiedAssignments)}</td></tr>`).join("")}</tbody></table></div>`:'<p class="empty-state">No volunteer report rows were returned.</p>'):'<p class="empty-state">Volunteer report unavailable.</p>'}</section>
      <p class="muted data-timestamp">${overview?.generatedAtUtc?`Overview generated ${escapeHtml(new Date(overview.generatedAtUtc).toLocaleString())}.`:"Report values are returned by the live API. No sample values are inserted."}</p>`;
  }
  form?.addEventListener("submit",event=>{
    event.preventDefault();error.innerHTML="";
    const from=form.elements.namedItem("from").value,to=form.elements.namedItem("to").value;
    if(from&&to&&from>to){error.innerHTML='<p class="error-message">The start date must be on or before the end date.</p>';return;}
    const filters={};
    if(from)filters.fromUtc=new Date(`${from}T00:00:00`).toISOString();
    if(to){const end=new Date(`${to}T00:00:00`);end.setDate(end.getDate()+1);filters.toUtc=end.toISOString();}
    load(filters);
  });
  document.querySelector("#report-reset")?.addEventListener("click",()=>{form.reset();error.innerHTML="";load();});
  await load();
}
export function destroy() {}
