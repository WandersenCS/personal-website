function decode(value) {
  return new TextDecoder().decode(Uint8Array.from(atob(value), (byte) => byte.charCodeAt(0)));
}

export function restorePageContent(root) {
  for (const element of root.querySelectorAll("[data-protected-html]")) {
    // The payload is rendered from the site's own Hugo templates at build time.
    element.innerHTML = decode(element.dataset.protectedHtml);
    delete element.dataset.protectedHtml;
  }

  for (const element of root.querySelectorAll("[data-protected-text]")) {
    element.textContent = decode(element.dataset.protectedText);
    delete element.dataset.protectedText;
  }
}

export function restoreContactHref(link) {
  if (link.dataset.contact) {
    link.setAttribute("href", decode(link.dataset.contact));
  }
}

const cvContent = document.querySelector("[data-protected-html]");
restorePageContent(document);

if (cvContent && location.hash) {
  let id = location.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // Keep literal IDs when the fragment contains invalid percent escapes.
  }
  const target = document.getElementById(id);
  if (target && cvContent.contains(target)) {
    target.scrollIntoView();
  }
}

for (const type of ["click", "pointerdown", "contextmenu"]) {
  document.addEventListener(type, (event) => {
    const link = event.target.closest("a[data-contact]");
    if (link) {
      restoreContactHref(link);
    }
  });
}
