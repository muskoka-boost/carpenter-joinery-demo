import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createMagneticButtons, createPointerDepth } from "./motion-effects.js";

document.documentElement.classList.add("js");
gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileMenuQuery = window.matchMedia("(max-width: 980px)");
const siteHeader = document.querySelector("[data-site-header]");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

function setMenu(open, { returnFocus = false } = {}) {
  if (!menuToggle || !navLinks) return;
  const shouldOpen = Boolean(open && mobileMenuQuery.matches);
  menuToggle.setAttribute("aria-expanded", String(shouldOpen));
  navLinks.dataset.open = String(shouldOpen);
  navLinks.toggleAttribute("inert", mobileMenuQuery.matches && !shouldOpen);
  document.body.classList.toggle("menu-open", shouldOpen);

  const label = menuToggle.querySelector(".sr-only");
  if (label) label.textContent = shouldOpen ? "Close navigation" : "Open navigation";
  if (!shouldOpen && returnFocus) menuToggle.focus();
}

setMenu(false);
menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
navLinks?.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenu(false, { returnFocus: true });
  }
});
document.addEventListener("pointerdown", (event) => {
  if (menuToggle?.getAttribute("aria-expanded") === "true" && !event.target.closest(".nav-shell")) {
    setMenu(false);
  }
});
mobileMenuQuery.addEventListener("change", () => setMenu(false));

let headerFrame = 0;
function updateHeader() {
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 180);
  headerFrame = 0;
}
window.addEventListener("scroll", () => {
  if (headerFrame) return;
  headerFrame = requestAnimationFrame(updateHeader);
}, { passive: true });
updateHeader();

const materialButtons = document.querySelectorAll("[data-material]");
const materialTitle = document.querySelector("[data-material-title]");
const materialDescription = document.querySelector("[data-material-description]");

materialButtons.forEach((button) => {
  button.addEventListener("click", () => {
    materialButtons.forEach((item) => item.setAttribute("aria-selected", String(item === button)));
    if (materialTitle) materialTitle.textContent = button.dataset.material;
    if (materialDescription) materialDescription.textContent = button.dataset.materialCopy;
  });
});

const projectSelect = document.querySelector('select[name="project"]');
const projectChoices = document.querySelectorAll("[data-project-choice]");

function chooseProject(value) {
  if (projectSelect) projectSelect.value = value;
  projectChoices.forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.projectChoice === value);
  });
}

projectChoices.forEach((button) => {
  button.addEventListener("click", () => {
    chooseProject(button.dataset.projectChoice);
    document.querySelector("#contact")?.scrollIntoView({
      behavior: reducedMotion.matches ? "auto" : "smooth",
      block: "start"
    });
  });
});
projectSelect?.addEventListener("change", () => chooseProject(projectSelect.value));

const demoForm = document.querySelector("[data-demo-form]");
const formStatus = demoForm?.querySelector(".form-status");

demoForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!demoForm.reportValidity()) return;
  const name = new FormData(demoForm).get("name")?.toString().trim();
  if (formStatus) {
    formStatus.textContent = `Thanks${name ? `, ${name}` : ""} — the example interaction is complete. No information was sent or stored.`;
  }
  if (!reducedMotion.matches) {
    gsap.fromTo(formStatus, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .4 });
  }
});

document.querySelectorAll(".faq-list details").forEach((detail) => {
  detail.addEventListener("toggle", () => {
    if (!detail.open) return;
    document.querySelectorAll(".faq-list details").forEach((other) => {
      if (other !== detail) other.open = false;
    });
  });
});

if (!reducedMotion.matches) {
  const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTimeline
    .from(".hero-image", { scale: 1.1, duration: 1.8, ease: "power2.out" })
    .from(".hero-eyebrow", { autoAlpha: 0, y: 18, duration: .65 }, .2)
    .from(".hero h1", { autoAlpha: 0, y: 45, duration: 1.05 }, .32)
    .from(".hero-copy, .hero-actions", { autoAlpha: 0, y: 25, stagger: .1, duration: .75 }, .62)
    .from(".hero-index, .hero-aside, .scroll-cue", { autoAlpha: 0, duration: .7 }, .85);

  gsap.utils.toArray("[data-reveal]").forEach((element) => {
    gsap.from(element, {
      y: 38,
      duration: .82,
      ease: "power3.out",
      clearProps: "transform",
      scrollTrigger: { trigger: element, start: "top 87%", once: true }
    });
  });

  gsap.to(".hero-image", {
    yPercent: 8,
    scale: 1.08,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .8 }
  });

  gsap.fromTo(".image-frame img", { yPercent: -5, scale: 1.2 }, {
    yPercent: 6,
    scale: 1.2,
    ease: "none",
    scrollTrigger: { trigger: ".approach-visual", start: "top bottom", end: "bottom top", scrub: .8 }
  });

  const removeDepth = createPointerDepth(gsap, ".service-row, .enquiry-form", {
    maxRotation: 1.6,
    lift: -3,
    perspective: 1400
  });
  const removeMagnetic = createMagneticButtons(gsap, ".button, .circle-button", { strength: 7 });

  window.addEventListener("pagehide", () => {
    removeDepth();
    removeMagnetic();
  }, { once: true });
}
