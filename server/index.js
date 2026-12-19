"use strict";

const crypto = require("node:crypto");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = Number(process.env.PORT || 10000);
const ADMIN_ID = String(process.env.ADMIN_ID || "").trim();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || "");
const JWT_SECRET = String(process.env.JWT_SECRET || "");
const ALLOWED_ORIGIN = String(process.env.ALLOWED_ORIGIN || "https://datta5566.github.io").trim();
const PASSWORD_SALT = crypto.randomBytes(16);
const PASSWORD_HASH = ADMIN_PASSWORD ? crypto.scryptSync(ADMIN_PASSWORD, PASSWORD_SALT, 64) : Buffer.alloc(0);

function validConfig() {
  return ADMIN_ID.length > 0 && ADMIN_PASSWORD.length >= 10 && JWT_SECRET.length >= 32;
}

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === ALLOWED_ORIGIN) return callback(null, true);
    return callback(new Error("Origin not allowed"));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "10kb" }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { ok: false, message: "Too many login attempts. Please wait 15 minutes and try again." }
});

function verifyPassword(password) {
  try {
    if (!PASSWORD_HASH.length) return false;
    const actual = crypto.scryptSync(password, PASSWORD_SALT, 64);
    return crypto.timingSafeEqual(actual, PASSWORD_HASH);
  } catch (_) {
    return false;
  }
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "knest-quality-auth", configured: validConfig() });
});

app.post("/api/auth/login", loginLimiter, (req, res) => {
  if (!validConfig()) return res.status(503).json({ ok: false, message: "Authentication service is not configured yet." });
  const id = String(req.body?.id || "").trim();
  const password = String(req.body?.password || "");
  if (!id || !password || id.length > 80 || password.length > 256) {
    return res.status(400).json({ ok: false, message: "Enter your employee ID and password." });
  }
  const idOk = id.toLowerCase() === ADMIN_ID.toLowerCase();
  const passwordOk = verifyPassword(password);
  if (!idOk || !passwordOk) return res.status(401).json({ ok: false, message: "Employee ID or password is incorrect." });

  const token = jwt.sign({ sub: ADMIN_ID, role: "admin" }, JWT_SECRET, { expiresIn: "2h", issuer: "knest-quality-auth", audience: "knest-quality-analytics" });
  return res.json({ ok: true, token, expiresIn: 7200, user: { id: ADMIN_ID, role: "admin" } });
});

app.get("/api/auth/me", (req, res) => {
  const header = String(req.headers.authorization || "");
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token || !JWT_SECRET) return res.status(401).json({ ok: false, message: "Please sign in again." });
  try {
    const user = jwt.verify(token, JWT_SECRET, { issuer: "knest-quality-auth", audience: "knest-quality-analytics" });
    return res.json({ ok: true, user: { id: user.sub, role: user.role } });
  } catch (_) {
    return res.status(401).json({ ok: false, message: "Your session has expired. Please sign in again." });
  }
});

app.listen(PORT, () => {
  console.log(`KNEST auth API listening on port ${PORT}`);
  if (!validConfig()) console.warn("Set ADMIN_ID, ADMIN_PASSWORD (10+ characters) and JWT_SECRET in the hosting environment.");
});
