import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const DATA_DIR = path.join(__dirname, "data");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");

const PROJECTS = [
  {
    id: "aurelia-ui",
    title: "Aurelia Commerce UI",
    summary: "High-contrast storefront system with accessible filtering, keyboard navigation, and instant cart state.",
    stack: ["HTML5", "CSS3", "React"]
  },
  {
    id: "creator-studio",
    title: "Creator Studio Hub",
    summary: "Editorial showcase and release calendar engineered for sub-second transitions across mobile and desktop.",
    stack: ["JavaScript", "CSS Grid", "REST API"]
  },
  {
    id: "token-workbench",
    title: "Design Token Workbench",
    summary: "Live typography and contrast inspector that exports production CSS custom properties.",
    stack: ["TypeScript", "React", "GitHub"]
  }
];

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || true }));
app.use(express.json({ limit: "64kb" }));

app.use(
  helmet({
    contentSecurityPolicy: false // keeps your Google Fonts working smoothly
  })
);

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 inquiries per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many inquiries from this IP. Please try again later." }
});

app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", owner: "Sarah Ajagogo" });
});

app.get("/api/projects", (_req, res) => {
  res.json({ projects: PROJECTS });
});

function isValidEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

app.post("/api/contact", contactLimiter, async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const scope = String(req.body?.scope || "General Inquiry").trim();
  const message = String(req.body?.message || "").trim();

  if (name.length < 2 || !isValidEmail(email) || message.length < 10) {
    return res.status(400).json({
      error: "Please provide your name, a valid email address, and a message (at least 10 characters)."
    });
  }

  const record = {
    id: crypto.randomUUID(),
    name,
    email,
    scope,
    message,
    createdAt: new Date().toISOString()
  };

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    let existing = [];
    try {
      const raw = await fs.readFile(INQUIRIES_FILE, "utf8");
      const parsed = JSON.parse(raw);
      existing = Array.isArray(parsed) ? parsed : [];
    } catch {
      existing = [];
    }

    existing.unshift(record);
    await fs.writeFile(INQUIRIES_FILE, JSON.stringify(existing, null, 2), "utf8");

    return res.status(201).json({
      ok: true,
      id: record.id,
      message: "Thank you, Sarah has received your inquiry."
    });
  } catch (err) {
    console.error("Inquiry save failed:", err);
    return res.status(500).json({ error: "Unable to save inquiry right now." });
  }
});

app.listen(PORT, () => {
  console.log(`Sarah Ajagogo portfolio running at http://localhost:${PORT}`);
});