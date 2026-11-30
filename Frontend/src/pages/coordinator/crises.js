import { crisisApi } from "../../api/crisis.api.js";
import { sessionService } from "../../services/session.service.js";
import { escapeHtml } from "../../utils/dom.js";
import { showToast } from "../../components/feedback/toast.js";

const types = ["Flood","Cyclone","Landslide","Drought","Tsunami","Conflict","Other"];
const date = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? "Unknown" : d.toLocaleString(); };
export function render() {
  const isAdmin = sessionService.getUser()?.role === "Admin";
  return `<section class="page-heading"><h1>Crisis events</h1><p>View active and inactive crisis events. Crisis event changes are restricted to Administrators by the backend.</p></section>
    ${isAdmin ? `<section class="panel"><h2>Create crisis event</h2><form id="crisis-create"><div class="form-field"><label for="crisis-name">Name</label><input id="crisis-name" name="name" minlength="3" maxlength="150" required></div><div class="form-field"><label for="crisis-description">Description</label><textarea id="crisis-description" name="description" minlength="10" maxlength="2000" required></textarea></div><div class="form-row"><div class="form-field"><label for="crisis-type">Type</label><select id="crisis-type" name="type">${types.map(t=>`<option>${t}</option>`).join("")}</select></div><div class="form-field"><label for="crisis-start">Started at</label><input id="crisis-start" name="startedAt" type="datetime-local" required></div></div><button class="button" type="submit">Create crisis</button><p id="crisis-create-message" aria-live="polite"></p></form></section>` : ""}
    <section id="crisis-list" class="panel"><p class="muted">Loading crisis events…</p></section>`;
}
function renderList(items) {
  if (!items.length) return `<p class="empty-state">No crisis events are available.</p>`;
  return `<div class="request-list">${items.map(c=>`<article class="request-card"><div class="request-card__top"><h2>${escapeHtml(c.name)}</h2><span class="status-pill">${c.isActive ? "Active" : "Inactive"}</span></div><p>${escapeHtml(c.description)}</p><div class="request-meta"><span>Type: ${escapeHtml(c.type)}</span><span>Started: ${escapeHtml(date(c.startedAt))}</span></div><a href="#/coordinator/crises/${encodeURIComponent(c.id)}">View details</a></article>`).join("")}</div>`;
}
export async function init() {
  const host = document.querySelector("#crisis-list");
  const load = async () => { host.innerHTML = `<p class="muted">Loading crisis events…</p>`; try { host.innerHTML = renderList(await crisisApi.getAll()); } catch(e) { host.innerHTML = `<div class="error-message">${escapeHtml(e.message)}</div>`; } };
  await load();
  const form = document.querySelector("#crisis-create");
  form?.addEventListener("submit", async event => {
    event.preventDefault(); const data = new FormData(form); const message = document.querySelector("#crisis-create-message");
    const startedAt = new Date(data.get("startedAt"));
    const dto = { name: String(data.get("name")).trim(), description: String(data.get("description")).trim(), type: data.get("type"), startedAt: startedAt.toISOString() };
    if (dto.name.length < 3 || dto.description.length < 10 || Number.isNaN(startedAt.getTime())) { message.textContent = "Check the required fields and date."; return; }
    const submit = form.querySelector("button[type=submit]"); submit.disabled = true;
    try { await crisisApi.create(dto); form.reset(); message.textContent = "Crisis event created."; showToast("Crisis event created", "success"); await load(); }
    catch(e) { message.textContent = e.message; }
    finally { submit.disabled = false; }
  });
}
export function destroy() {}
