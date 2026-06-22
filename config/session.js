import session from "express-session";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import createFileStore from "session-file-store";
import createMemoryStore from "memorystore";
import { notify } from "../realtime/notifier.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FileStore = createFileStore(session);
const MemoryStore = createMemoryStore(session);

const sessionsPath = path.join(__dirname, "../sessions_app4");

let store;

try {
  fs.mkdirSync(sessionsPath, { recursive: true });
  fs.accessSync(sessionsPath, fs.constants.W_OK);

  store = new FileStore({
    path: sessionsPath,
    ttl: 86400,
    retries: 1,
    reapInterval: 3600,
    logFn: () => {}, // ลด log spam
  });

  console.log("✅ Session FileStore ready:", sessionsPath);

  try {
    notify({
      type: "success",
      code: "SESSION_FILESTORE_READY",
      message: "Session FileStore พร้อมใช้งาน",
      data: { path: sessionsPath },
      target: "admin",
    });
  } catch {}
} catch (err) {
  console.warn("⚠️ FileStore failed, using MemoryStore");
  console.warn(err.message);

  store = new MemoryStore({
    checkPeriod: 1000 * 60 * 60,
  });

  try {
    notify({
      type: "warning",
      code: "SESSION_FALLBACK_MEMORY",
      message: "Session FileStore ใช้งานไม่ได้",
      data: { error: err.message },
      target: "admin",
    });
  } catch {}
}

/**
 * ตรวจ environment
 */
const isProduction = process.env.NODE_ENV === "production";

/**
 * Session Config
 */
const sessionConfig = session({
  name: "jsAPP4.sid",

  store,

  secret: process.env.SESSION_SECRET || "dev-secret",

  resave: false,

  saveUninitialized: false,

  rolling: true,

  proxy: true,

  unset: "destroy", // ถ้า session ถูกลบ ให้ destroy ทันที

  cookie: {
    httpOnly: true,

    maxAge: 1000 * 60 * 60 * 24, // 1 day

    secure: isProduction,

    sameSite: "lax",

    path: "/",
  },
});

export default sessionConfig;
