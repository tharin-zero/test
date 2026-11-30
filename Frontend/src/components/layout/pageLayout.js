import { navbar } from "./navbar.js";
import { footer } from "./footer.js";
import { sidebar } from "./sidebar.js";

export function pageLayout(content) {
  const authenticated = Boolean(sessionStorage.getItem("humanitarian.auth.session"));
  if (!authenticated) return `<div class="public-shell">${navbar()}<main id="page-content" class="public-content">${content}</main>${footer()}</div>`;
  return `<div class="app-shell">${sidebar()}<div class="app-main">${navbar()}<main id="page-content" class="page-content"><div class="content-inner">${content}</div></main>${footer()}</div></div>`;
}
