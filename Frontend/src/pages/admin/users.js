import { adminUsersApi } from "../../api/admin-users.api.js";
import { escapeHtml } from "../../utils/dom.js";
import { showToast } from "../../components/feedback/toast.js";

export function render() {
  return `<section class="page-heading"><div><h1>User role management</h1><p>Change the role assigned to a known platform account.</p></div></section>
    <section class="panel"><div class="notice notice--warning"><strong>Directory limitation</strong><p>The current backend exposes role changes by user ID, but it does not expose an administrator user-list endpoint. This page therefore does not invent a user directory. Obtain the account ID from an approved source before changing a role.</p></div>
    <form id="role-change-form" class="role-form">
      <div class="form-field"><label for="target-user-id">User ID</label><input id="target-user-id" name="userId" type="text" required minlength="36" maxlength="36" pattern="[0-9a-fA-F-]{36}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autocomplete="off"><small class="muted">Enter the account GUID.</small></div>
      <div class="form-field"><label for="target-role">New role</label><select id="target-role" name="role" required><option value="Citizen">Citizen</option><option value="Volunteer">Volunteer</option><option value="Coordinator">Coordinator</option></select><small class="muted">Admin roles can only be provisioned through a controlled database operation.</small></div>
      <div class="form-actions"><button class="button" type="submit">Update user role</button></div>
      <div id="role-change-feedback" aria-live="polite"></div>
    </form></section>
    <section class="panel"><h2>Role change safeguards</h2><ul class="safeguard-list"><li>The backend prevents administrators from changing their own role.</li><li>The backend rejects invalid roles and blocks assigning Admin through this endpoint.</li><li>Changes are submitted to the existing authenticated admin API. The API remains the authority for the result.</li></ul></section>`;
}
export function init() {
  const form = document.querySelector("#role-change-form");
  const feedback = document.querySelector("#role-change-feedback");
  form?.addEventListener("submit", async event => {
    event.preventDefault();
    const userId = form.elements.namedItem("userId").value.trim();
    const role = form.elements.namedItem("role").value;
    if (!/^[0-9a-f-]{8}-[0-9a-f-]{4}-[1-8][0-9a-f-]{3}-[89ab][0-9a-f-]{3}-[0-9a-f-]{12}$/i.test(userId)) {
      feedback.innerHTML = '<p class="error-message">Enter a valid user ID.</p>';
      return;
    }
    if (!window.confirm(`Change this account's role to ${role}?`)) return;
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    feedback.innerHTML = '<p class="muted">Submitting role change…</p>';
    try {
      const result = await adminUsersApi.changeRole(userId,{role});
      feedback.innerHTML = `<div class="success-message"><strong>Role updated.</strong><p>${escapeHtml(result?.fullName || result?.email || userId)} is now assigned the ${escapeHtml(result?.role || role)} role.</p></div>`;
      showToast("User role updated successfully.","success");
      form.reset();
    } catch (error) {
      feedback.innerHTML = `<p class="error-message">${escapeHtml(error.message)}</p>`;
    } finally {
      button.disabled = false;
    }
  });
}
export function destroy() {}
