const STACK = [
  { name: "HTML5", role: "Semantic structure & accessibility" },
  { name: "CSS3", role: "Editorial layouts & design tokens" },
  { name: "JavaScript", role: "Interactive state & async UX" },
  { name: "React", role: "Modular component architecture" },
  { name: "GitHub", role: "Version control & CI workflows" },
  { name: "Web Platform", role: "Performance, SEO & Core Web Vitals" }
];


  

function renderStack() {
  const grid = document.getElementById("stack-grid");
  if (!grid) return;

  grid.innerHTML = STACK.map(
    (item) => `
      <article class="stack-card">
        <strong>${item.name}</strong>
        <span>${item.role}</span>
      </article>
    `
  ).join("");
}


const PROJECT_DETAILS = {
  "aurelia-ui": {
    role: "Lead Frontend Architecture",
    challenge: "Legacy storefront felt sluggish on mobile and lacked keyboard-accessible product filtering.",
    outcome: "Rebuilt the UI with semantic HTML5 and modular CSS tokens, delivering instant filtering and clean mobile UX."
  },
  "creator-studio": {
    role: "UI Engineering & API Integration",
    challenge: "Creators needed a fast editorial hub to publish launches and manage release calendars from one view.",
    outcome: "Engineered a responsive grid backed by a REST API with smooth client-side state transitions."
  },
  "token-workbench": {
    role: "Design Systems Engineering",
    challenge: "Designers struggled to preview contrast ratios and export consistent CSS custom properties.",
    outcome: "Built an interactive workbench that validates contrast live and exports production-ready tokens."
  }
};

let currentProjects = [];

function renderProjects(projects) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  currentProjects = projects;
  grid.innerHTML = projects
    .map(
      (project, index) => `
        <article class="project-card" data-project-index="${index}" tabindex="0" role="button" aria-label="View case study for ${project.title}">
          <div>
            <h3>${project.title}</h3>
            <p>${project.summary}</p>
            <p class="card-hint">Click to view case study →</p>
          </div>
          <div class="tags">
            ${(project.stack || []).map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </article>
      `
    )
    .join("");

  grid.querySelectorAll(".project-card").forEach((card) => {
    const open = () => openProjectModal(currentProjects[Number(card.dataset.projectIndex)]);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

function openProjectModal(project) {
  const modal = document.getElementById("project-modal");
  if (!modal || !project) return;

  const extra = PROJECT_DETAILS[project.id] || {
    role: "Frontend Development",
    challenge: "Crafting a refined, responsive interface aligned with the brand's visual identity.",
    outcome: "Delivered a fast, accessible experience ready for production."
  };

  document.getElementById("modal-role").textContent = extra.role;
  document.getElementById("modal-title").textContent = project.title;
  document.getElementById("modal-summary").textContent = project.summary;
  document.getElementById("modal-challenge").textContent = extra.challenge;
  document.getElementById("modal-outcome").textContent = extra.outcome;
  document.getElementById("modal-tags").innerHTML = (project.stack || [])
    .map((tag) => `<span class="tag">${tag}</span>`)
    .join("");

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

function initModal() {
  const modal = document.getElementById("project-modal");
  if (!modal) return;

  const close = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  };

  document.getElementById("modal-close")?.addEventListener("click", close);
  document.getElementById("modal-dismiss")?.addEventListener("click", close);
  document.getElementById("modal-inquire")?.addEventListener("click", close);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

async function loadProjects() {
  try {
    const res = await fetch("/api/projects");
    if (!res.ok) throw new Error("Failed to load projects");
    const data = await res.json();
    renderProjects(Array.isArray(data.projects) ? data.projects : FALLBACK_PROJECTS);
  } catch {
    renderProjects(FALLBACK_PROJECTS);
  }
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");
  if (!form || !status || !submitBtn) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.className = "form-status";
    status.textContent = "Sending inquiry...";
    submitBtn.disabled = true;

    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Please check your inputs and try again.");
      }

      form.reset();
      status.classList.add("success");
      status.textContent = data.message || "Thank you—your inquiry has been received.";
    } catch (err) {
      status.classList.add("error");
      status.textContent = err.message || "Could not submit your inquiry.";
    } finally {
      submitBtn.disabled = false;
    }
  });
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

renderStack();
loadProjects();
initNav();
initContactForm();
initModal();