"use client";

// DOMPurify runs in the browser DOM, so this helper is client-only. It is used
// to sanitise (a) admin-authored rich text in the visual designer before it is
// persisted and (b) raw HTML/CSS/JS lecture content before it is injected into
// a sandboxed <iframe srcdoc>, where it cannot escape the lecture scope.

import DOMPurify from "dompurify";

/** Sanitise untrusted HTML, stripping scripts and event handlers. */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "link", "meta"],
    FORBID_ATTR: ["style"],
  });
}

/** Sanitise an entire lecture bundle before embedding it in an iframe. */
export function sanitizeLecture(code: string): string {
  // A lecture may legitimately contain CSS/JS *inside* a sandboxed iframe.
  // DOMPurify only neutralises HTML-level injection here; the iframe sandbox
  // attribute (no allow-same-origin) is the actual containment boundary.
  return DOMPurify.sanitize(code, {
    FORBID_TAGS: ["iframe", "object", "embed", "link", "meta", "base"],
  });
}
