import { volunteersApi } from "../../api/volunteers.api.js";
import { esc,errorHtml,loading } from "../phase4-ui.js";
export function render(){return `<section class="page-heading"><div><h1>Volunteer dashboard</h1><p>Your profile, upcoming commitments and assignment progress.</p></div><div class="quick-links"><a class="button button--secondary" href="#/volunteer/availability">Update availability</a><a class="button" href="#/volunteer/assignments">View assignments</a></div></section><div id="volunteer-home">${loading("Loading your volunteer workspace…")}</div>`;}
export async function init(){
 const host=document.querySelector("#volunteer-home");
 try{
  const [profile,assignments]=await Promise.all([volunteersApi.getMyProfile(),volunteersApi.getAssignments()]);
  const rows=Array.isArray(assignments)?assignments:[];
  const count=status=>rows.filter(a=>String(a.status||"").toLowerCase()===status.toLowerCase()).length;
  const active=rows.filter(a=>["Accepted","InProgress"].includes(a.status));
  host.innerHTML=`<section class="metric-grid metric-grid--three">
   <article class="metric-card"><span class="metric-label">Total assignments</span><strong>${rows.length.toLocaleString()}</strong><small>Assignments linked to your profile</small></article>
   <article class="metric-card"><span class="metric-label">Awaiting response</span><strong>${count("Offered").toLocaleString()}</strong><small>Offers that need your attention</small></article>
   <article class="metric-card"><span class="metric-label">In progress</span><strong>${count("InProgress").toLocaleString()}</strong><small>Accepted work underway</small></article>
  </section>
  <section class="panel"><div class="panel-heading-row"><div><h2>Volunteer profile</h2><p>Information coordinators use when matching assignments.</p></div><span class="status-pill ${profile.status==="Active"?"status-pill--completed":""}">${esc(profile.status)}</span></div>
   <div class="profile-summary"><div class="profile-summary-mark">${esc((profile.fullName||"V").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase())}</div><div><strong>${esc(profile.fullName)}</strong><p>${esc(profile.phone||"Phone not provided")} · ${esc(profile.address||"Address not provided")}</p><p><strong>Skills:</strong> ${esc((profile.skills||[]).map(s=>s.name).join(", ")||"No skills added")}</p></div></div>
   <div class="quick-links"><a href="#/volunteer/profile">Edit profile</a><a href="#/volunteer/availability">Manage availability</a></div>
  </section>
  <section class="panel"><div class="panel-heading-row"><div><h2>Current assignments</h2><p>Accepted and active work.</p></div><a href="#/volunteer/assignments">See all</a></div>
  ${active.length?`<div class="request-list">${active.slice(0,4).map(a=>`<article class="request-card"><div class="request-card__top"><h3>${esc(a.title)}</h3><span class="status-pill status-pill--in-progress">${esc(a.status)}</span></div><p>${esc(a.description)}</p><div class="request-meta"><span>${esc(a.crisisName)}</span><span>${esc(a.operationalArea)}</span></div><small class="muted">${esc(a.startsAt?new Date(a.startsAt).toLocaleString():"Schedule not provided")}</small></article>`).join("")}</div>`:'<p class="empty-state">You have no accepted or active assignments right now.</p>'}
  </section>`;
 }catch(e){
  host.innerHTML=e.status===404?`<section class="panel empty-state"><h2>Volunteer profile not set up</h2><p>Create your volunteer profile to start receiving assignments.</p><a class="button" href="#/volunteer/profile">Create profile</a></section>`:errorHtml(e);
 }
}
export function destroy(){}
