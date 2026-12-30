const CASE_DETAILS = {
  eatery: {
    title: "Eatery Web Experience",
    outcome:
      "Helps food and hospitality operators present menus clearly on mobile, capture orders/inquiries, and cut manual DM back-and-forth.",
    body: "Structured around scannable categories, fast initial load, and straightforward contact handoffs so visitors can act without friction.",
    links: [{ label: "Inquire About Similar Builds", href: "#contact" }]
  },
  corporate: {
    title: "Confidential Corporate Group Website",
    outcome:
      "Presents multi-division offerings and direct inquiry paths under confidentiality constraints (client name withheld).",
    body: "Built to maintain visual hierarchy, responsive breakpoints, and reliable navigation across desktop and mobile devices.",
    links: [{ label: "Discuss Architecture", href: "#contact" }]
  },
  portfolio: {
    title: "Sarah Ajagogo Portfolio Platform",
    outcome:
      "Full-stack Node.js/Express showcase with inquiry persistence, Helmet security headers, express-rate-limit, and automated Render deployment.",
    body: "Demonstrates end-to-end ownership from UI craft and server routing through Git-triggered cloud releases.",
    links: [
      {
        label: "GitHub Repository",
        href: "https://github.com/ladyluckminieatery-beep/sarah-ajagogo-portfolio"
      }
    ]
  }
};

const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const modal = document.getElementById("case-modal");
const modalTitle = document.getElementById("modal-title");
const modalOutcome = document.getElementById("modal-outcome");
const modalBody = document.getElementById("modal-body");
const modalLinks = document.getElementById("modal-links");
const modalClose = document.getElementById("modal-close");

document.querySelectorAll("[data-project]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-project");
    const data = CASE_DETAILS[key];
    if (!data || !modal) return;

    modalTitle.textContent = data.title;
    modalOutcome.textContent = `Outcome: ${data.outcome}`;
    modalBody.textContent = data.body;
    modalLinks.innerHTML = "";

    data.links.forEach((item) => {
      const a = document.createElement("a");
      a.href = item.href;
      a.textContent = item.label;
      a.className = "btn btn-gold";
      if (item.href.startsWith("http")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      } else {
        a.addEventListener("click", () => modal.close());
      }
      modalLinks.appendChild(a);
    });

    modal.showModal();
  });
});

modalClose?.addEventListener("click", () => modal?.close());
modal?.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

const form = document.getElementById("inquiry-form");
const statusEl = document.getElementById("form-status");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const payload = {
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim(),
    message: String(formData.get("message") || "").trim()
  };

  if (!payload.name || !payload.email || !payload.message) {
    if (statusEl) statusEl.textContent = "Please complete all fields.";
    return;
  }

  if (statusEl) statusEl.textContent = "Sending...";

  try {
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Unable to submit inquiry right now.");
    }

    form.reset();
    if (statusEl) {
      statusEl.textContent =
        data.message || "Inquiry received. Thank you for reaching out.";
    }
  } catch (err) {
    if (statusEl) {
      statusEl.textContent =
        err instanceof Error ? err.message : "Something went wrong.";
    }
  }
});