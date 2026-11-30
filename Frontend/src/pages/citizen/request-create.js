import { requestsApi } from "../../api/requests.api.js";
import { crisisApi } from "../../api/crisis.api.js";
import { showToast } from "../../components/feedback/toast.js";
import { escapeHtml } from "../../utils/dom.js";

const aidTypes = ["Food", "Water", "Medicine", "Clothing", "Shelter", "Hygiene", "Other"];
let crises = [];

export function render() {
  return `<section class="page-heading"><h1>Request assistance</h1><p>Tell us what support is needed and where it is needed.</p></section>
    <section class="panel form-panel"><form id="request-form">
      <label class="form-field"><span>Request title</span><input name="title" maxlength="150" required></label>
      <label class="form-field"><span>Description</span><textarea name="description" rows="4" maxlength="2000" required></textarea></label>
      <label class="form-field"><span>Type of aid needed</span><select name="aidNeeded">${aidTypes.map(x => `<option value="${x}">${x}</option>`).join("")}</select></label>
      <label class="form-field"><span>People affected</span><input name="peopleAffected" type="number" min="1" max="100000" value="1" required></label>
      <label class="form-field"><span>Active crisis</span><select name="crisisEventID" required><option value="">Loading active crises…</option></select></label>
      <div class="form-row"><label class="form-field"><span>Latitude</span><input name="latitude" type="number" min="-90" max="90" step="any" required></label>
      <label class="form-field"><span>Longitude</span><input name="longitude" type="number" min="-180" max="180" step="any" required></label></div>
      <p class="muted">Enter the coordinates of the location where assistance is needed.</p>
      <div id="request-error" role="alert"></div>
      <div class="action-row"><a class="button button--secondary" href="#/citizen/requests">Cancel</a><button class="button" type="submit" disabled>Submit request</button></div>
    </form></section>`;
}
export async function init() {
  if (typeof document === "undefined") return;
  const form = document.querySelector("#request-form");
  const crisisSelect = form.elements.crisisEventID;
  const submit = form.querySelector('[type="submit"]');
  try {
    const data = await crisisApi.getAll();
    crises = Array.isArray(data) ? data.filter(x => x.isActive) : [];
    crisisSelect.innerHTML = '<option value="">Choose an active crisis</option>' +
      crises.map(x => `<option value="${escapeHtml(x.id)}">${escapeHtml(x.name)} · ${escapeHtml(x.type)}</option>`).join("");
    submit.disabled = crises.length === 0;
    if (!crises.length) document.querySelector("#request-error").innerHTML = '<p class="muted">There are no active crises available for a new request right now.</p>';
  } catch (error) {
    crisisSelect.innerHTML = '<option value="">Unable to load crises</option>';
    document.querySelector("#request-error").innerHTML = `<div class="error-message">${escapeHtml(error.message)}</div>`;
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity() || !crises.length) return;
    const data = new FormData(form);
    const dto = {
      title: String(data.get("title")).trim(),
      description: String(data.get("description")).trim(),
      aidNeeded: data.get("aidNeeded"),
      peopleAffected: Number(data.get("peopleAffected")),
      latitude: Number(data.get("latitude")),
      longitude: Number(data.get("longitude")),
      crisisEventID: data.get("crisisEventID")
    };
    submit.disabled = true;
    document.querySelector("#request-error").textContent = "";
    try {
      const created = await requestsApi.create(dto);
      showToast("Your assistance request has been submitted.", "success");
      window.location.hash = `/citizen/requests/${created.id}`;
    } catch (error) {
      document.querySelector("#request-error").innerHTML = `<div class="error-message">${escapeHtml(error.message)}</div>`;
      submit.disabled = false;
    }
  });
}
export function destroy() { crises = []; }
