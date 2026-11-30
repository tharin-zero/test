import { aiApi } from "../../api/ai.api.js";
import { crisisApi } from "../../api/crisis.api.js";
import { escapeHtml } from "../../utils/dom.js";
import { showToast } from "../../components/feedback/toast.js";

export function render() {
  return '<section class="page-heading"><div><h1>Decision support</h1><p>Use backend-generated baseline forecasts and activity flags to support human review.</p></div></section>' +
    '<section class="panel"><div class="panel-heading-row"><div><h2>Demand forecast</h2><p>Uses the previous 90 days of requests. This is a statistical baseline, not a machine-learning prediction.</p></div></div>' +
    '<form id="forecast-form" class="filter-form"><div class="form-field"><label for="forecast-crisis">Crisis event</label><select id="forecast-crisis" name="crisisEventId"><option value="">All crisis events</option></select></div>' +
    '<div class="form-field"><label for="forecast-days">Forecast horizon (7 to 90 days)</label><input id="forecast-days" name="days" type="number" min="7" max="90" step="1" value="30" required></div>' +
    '<div class="form-actions"><button class="button" type="submit">Generate forecast</button></div></form><div id="forecast-result" aria-live="polite"></div></section>' +
    '<section class="panel"><div class="panel-heading-row"><div><h2>Suspicious activity scan</h2><p>Scans the last 24 hours. Returned flags are indicators for human review, not proof of misconduct.</p></div><button id="run-activity-scan" class="button button--secondary" type="button">Run 24-hour scan</button></div>' +
    '<div id="activity-scan-result" aria-live="polite"><p class="muted">No scan has been run in this session.</p></div></section>';
}

export async function init() {
  const crisisSelect = document.querySelector("#forecast-crisis");
  try {
    const crises = await crisisApi.getAll();
    (Array.isArray(crises) ? crises : []).filter(item => item.isActive).forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      crisisSelect.append(option);
    });
  } catch {
    // An unfiltered forecast remains available when crisis lookup is unavailable.
  }

  document.querySelector("#forecast-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const days = Number(form.elements.namedItem("days").value);
    const result = document.querySelector("#forecast-result");
    if (!Number.isInteger(days) || days < 7 || days > 90) {
      result.innerHTML = '<p class="error-message">Choose a forecast horizon between 7 and 90 days.</p>';
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    result.innerHTML = '<div class="loader"><span class="loader__indicator"></span>Generating estimate…</div>';
    try {
      const data = await aiApi.getDemandForecast({
        crisisEventId: form.elements.namedItem("crisisEventId").value || undefined,
        days
      });
      const rows = Array.isArray(data.forecast) ? data.forecast : [];
      if (!rows.length) {
        result.innerHTML = '<p class="empty-state">The backend returned no forecast categories.</p>';
      } else {
        const body = rows.map(row => '<tr><td>' + escapeHtml(row.category) + '</td><td>' +
          escapeHtml(row.historicalRequestsLast90Days) + '</td><td><strong>' +
          escapeHtml(row.estimatedRequests) + '</strong></td><td>' + escapeHtml(row.confidence) +
          '</td><td>' + escapeHtml(row.method) + '</td></tr>').join("");
        result.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Aid category</th><th>Requests in last 90 days</th><th>Estimated requests</th><th>Confidence</th><th>Method</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
          '<p class="muted">' + escapeHtml(data.note || "Baseline estimate only.") + '</p>';
      }
    } catch (error) {
      result.innerHTML = '<p class="error-message">' + escapeHtml(error.message) + '</p>';
    } finally {
      button.disabled = false;
    }
  });

  document.querySelector("#run-activity-scan")?.addEventListener("click", async event => {
    const button = event.currentTarget;
    const result = document.querySelector("#activity-scan-result");
    if (!window.confirm("Run the 24-hour activity scan? Review flags will be written to the audit log.")) return;
    button.disabled = true;
    result.innerHTML = '<div class="loader"><span class="loader__indicator"></span>Scanning recent activity…</div>';
    try {
      const data = await aiApi.scanSuspiciousActivity();
      const flags = Array.isArray(data.flags) ? data.flags : [];
      if (!flags.length) {
        result.innerHTML = '<p class="empty-state">No review flags were returned for the scanned period.</p>';
      } else {
        const rows = flags.map(flag => {
          const reference = flag.userId || flag.donationId || "Not supplied";
          const details = flag.count ? flag.count + " requests in 24 hours" :
            flag.amount != null ? flag.amount + " " + (flag.currency || "") : "Review flagged record";
          return '<tr><td>' + escapeHtml(flag.category) + '</td><td>' + escapeHtml(reference) +
            '</td><td>' + escapeHtml(details) + '</td><td><span class="status-pill status-pill--pending">Human review required</span></td></tr>';
        }).join("");
        result.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Flag</th><th>Reference</th><th>Details</th><th>Review</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      }
      result.insertAdjacentHTML("beforeend", '<p class="muted">' + escapeHtml(data.note || "Flags are indicators for human review.") +
        ' Scanned ' + escapeHtml(new Date(data.scannedAtUtc).toLocaleString()) + '.</p>');
      showToast("Activity scan completed. " + flags.length + " flag(s) returned.", "success");
    } catch (error) {
      result.innerHTML = '<p class="error-message">' + escapeHtml(error.message) + '</p>';
    } finally {
      button.disabled = false;
    }
  });
}
export function destroy() {}
