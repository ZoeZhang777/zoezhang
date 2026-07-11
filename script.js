const navLinks = [...document.querySelectorAll(".nav-links a")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-40% 0px -52% 0px", threshold: 0.01 }
);

sections.forEach((section) => observer.observe(section));

const revealTargets = [
  ...document.querySelectorAll(
    ".section-panel, .position-grid article, .timeline article, .work-card, .detail-card, .education-emblem, .contact-card"
  ),
];

if (reduceMotion) {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
} else {
  revealTargets.forEach((target, index) => {
    target.classList.add("reveal");
    target.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
}

if (!reduceMotion) {
  document.querySelectorAll(".tile-photo, .tile-illustration, .tile-hello, .tile-intro").forEach((tile) => {
    tile.addEventListener("pointermove", (event) => {
      const rect = tile.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      tile.style.setProperty("--tilt-x", `${(-y * 4).toFixed(2)}deg`);
      tile.style.setProperty("--tilt-y", `${(x * 4).toFixed(2)}deg`);
      tile.style.setProperty("--image-x", `${(x * 12).toFixed(1)}px`);
      tile.style.setProperty("--image-y", `${(y * 12).toFixed(1)}px`);
    });

    tile.addEventListener("pointerleave", () => {
      tile.style.removeProperty("--tilt-x");
      tile.style.removeProperty("--tilt-y");
      tile.style.removeProperty("--image-x");
      tile.style.removeProperty("--image-y");
    });
  });

  document.querySelectorAll(".position-grid article").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      card.style.setProperty("--liquid-x", `${x.toFixed(1)}%`);
      card.style.setProperty("--liquid-y", `${y.toFixed(1)}%`);
      card.classList.add("is-liquid-active");
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--liquid-x");
      card.style.removeProperty("--liquid-y");
      card.classList.remove("is-liquid-active");
    });
  });
}

const scrollToHashWithOffset = () => {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  const topbar = document.querySelector(".topbar");
  if (!target || !topbar) return;
  const top = target.getBoundingClientRect().top + window.scrollY - topbar.offsetHeight;
  window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
};

const backToTop = document.querySelector(".back-to-top");
const updateBackToTop = () => {
  if (!backToTop) return;
  const home = document.querySelector("#home");
  const threshold = home ? home.offsetHeight * 0.72 : window.innerHeight * 0.72;
  backToTop.classList.toggle("is-visible", window.scrollY > threshold);
};

window.addEventListener("load", () => {
  window.setTimeout(scrollToHashWithOffset, 0);
  window.setTimeout(updateBackToTop, 0);
});
window.addEventListener("hashchange", () => {
  window.setTimeout(scrollToHashWithOffset, 0);
  window.setTimeout(updateBackToTop, 0);
});
window.addEventListener("scroll", updateBackToTop, { passive: true });

const imageDialog = document.querySelector("#workflow-image-dialog");
const imageDialogOpeners = [...document.querySelectorAll("[data-image-dialog-open]")];
const imageDialogClose = document.querySelector("[data-image-dialog-close]");
const imageDialogViewport = document.querySelector("[data-image-dialog-viewport]");
const imageDialogZoomIn = document.querySelector("[data-image-dialog-zoom-in]");
const imageDialogZoomOut = document.querySelector("[data-image-dialog-zoom-out]");
const imageDialogZoomLevel = document.querySelector("[data-image-dialog-zoom-level]");
let imageDialogTrigger = null;
let imageDialogZoom = 1;
let imageDialogDrag = null;

const updateImageDialogZoom = (nextZoom) => {
  imageDialogZoom = Math.min(2.8, Math.max(1, Math.round(nextZoom * 10) / 10));
  imageDialogViewport?.style.setProperty("--image-zoom", imageDialogZoom);
  if (imageDialogZoomLevel) imageDialogZoomLevel.value = `${Math.round(imageDialogZoom * 100)}%`;
  imageDialogZoomOut?.toggleAttribute("disabled", imageDialogZoom <= 1);
  imageDialogZoomIn?.toggleAttribute("disabled", imageDialogZoom >= 2.8);
};

const closeImageDialog = () => {
  if (!imageDialog || imageDialog.hidden) return;
  imageDialog.hidden = true;
  document.body.classList.remove("has-image-dialog");
  imageDialogViewport?.classList.remove("is-dragging");
  imageDialogDrag = null;
  imageDialogTrigger?.focus();
};

imageDialogOpeners.forEach((opener) => {
  opener.addEventListener("click", () => {
    if (!imageDialog) return;
    imageDialogTrigger = opener;
    imageDialog.hidden = false;
    document.body.classList.add("has-image-dialog");
    updateImageDialogZoom(1);
    if (imageDialogViewport) {
      imageDialogViewport.scrollLeft = 0;
      imageDialogViewport.scrollTop = 0;
    }
    imageDialogClose?.focus();
  });
});

imageDialogClose?.addEventListener("click", closeImageDialog);

imageDialog?.addEventListener("click", (event) => {
  if (event.target === imageDialog) closeImageDialog();
});

imageDialogZoomIn?.addEventListener("click", () => updateImageDialogZoom(imageDialogZoom + 0.4));
imageDialogZoomOut?.addEventListener("click", () => updateImageDialogZoom(imageDialogZoom - 0.4));

imageDialogViewport?.addEventListener("pointerdown", (event) => {
  if (imageDialogZoom <= 1) return;
  imageDialogDrag = { x: event.clientX, y: event.clientY, left: imageDialogViewport.scrollLeft, top: imageDialogViewport.scrollTop };
  imageDialogViewport.classList.add("is-dragging");
  imageDialogViewport.setPointerCapture(event.pointerId);
});

imageDialogViewport?.addEventListener("pointermove", (event) => {
  if (!imageDialogDrag) return;
  imageDialogViewport.scrollLeft = imageDialogDrag.left - (event.clientX - imageDialogDrag.x);
  imageDialogViewport.scrollTop = imageDialogDrag.top - (event.clientY - imageDialogDrag.y);
});

const stopImageDialogDrag = () => {
  imageDialogDrag = null;
  imageDialogViewport?.classList.remove("is-dragging");
};

imageDialogViewport?.addEventListener("pointerup", stopImageDialogDrag);
imageDialogViewport?.addEventListener("pointercancel", stopImageDialogDrag);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeImageDialog();
});
