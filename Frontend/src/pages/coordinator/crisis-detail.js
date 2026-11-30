import { crisisApi } from "../../api/crisis.api.js";
import { sessionService } from "../../services/session.service.js";
import { escapeHtml } from "../../utils/dom.js";
import { showToast } from "../../components/feedback/toast.js";
const types=["Flood","Cyclone","Landslide","Drought","Tsunami","Conflict","Other"];
const date=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?"Unknown":d.toLocaleString();};
const localDateTime=v=>{const d=new Date(v);if(Number.isNaN(d.getTime()))return "";const local=new Date(d.getTime()-d.getTimezoneOffset()*60000);return local.toISOString().slice(0,16);};
export function render(){return `<section class="page-heading"><a href="#/coordinator/crises">← Crisis events</a><h1>Crisis event details</h1></section><section id="crisis-detail" class="panel"><p class="muted">Loading crisis event…</p></section>`;}
export async function init(params={}){
 const host=document.querySelector("#crisis-detail"); if(!params.id){host.innerHTML='<p class="error-message">A crisis event ID is required.</p>';return;}
 try{
  const c=await crisisApi.getById(params.id); const admin=sessionService.getUser()?.role==="Admin";
  host.innerHTML=`<h2>${escapeHtml(c.name)}</h2><p>${escapeHtml(c.description)}</p><dl class="detail-grid"><div><dt>Type</dt><dd>${escapeHtml(c.type)}</dd></div><div><dt>Status</dt><dd>${c.isActive?"Active":"Inactive"}</dd></div><div><dt>Started</dt><dd>${escapeHtml(date(c.startedAt))}</dd></div></dl>
  ${admin?`<form id="crisis-edit" class="panel"><h3>Edit crisis</h3><div class="form-field"><label>Name</label><input name="name" minlength="3" maxlength="150" required value="${escapeHtml(c.name)}"></div><div class="form-field"><label>Description</label><textarea name="description" minlength="10" maxlength="2000" required>${escapeHtml(c.description)}</textarea></div><div class="form-row"><div class="form-field"><label>Type</label><select name="type">${types.map(t=>`<option ${t===c.type?"selected":""}>${t}</option>`).join("")}</select></div><div class="form-field"><label>Started at</label><input name="startedAt" type="datetime-local" required value="${escapeHtml(localDateTime(c.startedAt))}"></div></div><button class="button" type="submit">Save changes</button></form><button id="crisis-toggle" class="button button--secondary">${c.isActive?"Deactivate":"Activate"} crisis</button><p class="muted">Only Admin accounts can change crisis event information or activation.</p>`:`<p class="muted">Coordinator access is read-only for crisis event management. The backend restricts create, edit and activation operations to Admins.</p>`}`;
  document.querySelector("#crisis-edit")?.addEventListener("submit",async e=>{e.preventDefault();const d=new FormData(e.currentTarget);const started=new Date(d.get("startedAt"));const dto={name:String(d.get("name")).trim(),description:String(d.get("description")).trim(),type:d.get("type"),startedAt:started.toISOString()};const b=e.currentTarget.querySelector("button");b.disabled=true;try{await crisisApi.update(c.id,dto);showToast("Crisis event updated","success");window.location.reload();}catch(err){showToast(err.message,"error");b.disabled=false;}});
  document.querySelector("#crisis-toggle")?.addEventListener("click",async e=>{if(!window.confirm(`Are you sure you want to ${c.isActive?"deactivate":"activate"} this crisis?`))return;e.currentTarget.disabled=true;try{await crisisApi.setActivation(c.id,!c.isActive);showToast("Crisis activation updated","success");window.location.reload();}catch(err){showToast(err.message,"error");e.currentTarget.disabled=false;}});
 }catch(e){host.innerHTML=`<div class="error-message">${escapeHtml(e.message)}</div><a href="#/coordinator/crises">Return to crisis events</a>`;}
}
export function destroy(){}
