let ioInstance = null;

export const EVENT_NAME = "system:notify";

const ALLOWED_TYPES = new Set(["info", "success", "warning", "error"]);

export function initNotifier(io) {
  if (!io) {
    console.warn("⚠️ initNotifier called without io");
    return;
  }
  ioInstance = io;
}

function normalizeType(type) {
  if (!type) return "info";
  return ALLOWED_TYPES.has(type) ? type : "info";
}

function buildPayload({ type, code, message, data }) {
  return {
    type: normalizeType(type),
    code,
    message: `📢: ${message || "มีการแจ้งเตือนจากระบบ"}`,
    data,
    time: Date.now()
  };
}

/* ======================================================
   🔔 BROADCAST (ใช้เมื่อ “ตั้งใจ” เท่านั้น)
====================================================== */
export function notify(payload) {
  console.error("❌ notify() is deprecated. Called with:", payload);
}


// export function notify({
  
//   type = "info",
//   code = "SYSTEM_NOTIFY",
//   message,
//   data = null
// } = {}) {

//   if (!ioInstance) return;

//   const payload = buildPayload({ type, code, message, data });

//   console.warn("⚠️ notify broadcast");

//   ioInstance.emit(EVENT_NAME, payload);
// }

/* ======================================================
   🔔 USER
====================================================== */
export function notifyToUser(userId, {
  type = "info",
  code = "SYSTEM_NOTIFY",
  message,
  data = null
} = {}) {

  if (!ioInstance) return;

  if (!userId) {
    console.warn("⚠️ notifyToUser: missing userId → skip");
    return;
  }

  const payload = buildPayload({ type, code, message, data });

  ioInstance.to(`user:${String(userId)}`).emit(EVENT_NAME, payload);
}

/* ======================================================
   🔔 SOCKET
====================================================== */
export function notifyToSocket(socketId, {
  type = "info",
  code = "SYSTEM_NOTIFY",
  message,
  data = null
} = {}) {

  if (!ioInstance) return;

  if (!socketId) {
    console.warn("⚠️ notifyToSocket: missing socketId → skip");
    return;
  }

  const payload = buildPayload({ type, code, message, data });

  ioInstance.to(socketId).emit(EVENT_NAME, payload);
}

/* ======================================================
   🔥 SMART NOTIFY (ตัวหลักที่ควรใช้)
   - รองรับเติม userId ทีหลัง
   - กัน broadcast พลาด
====================================================== */
export function notifySmart({
  userId = null,
  socketId = null,
  type = "info",
  code = "SYSTEM_NOTIFY",
  message,
  data = null
} = {}) {

  if (!ioInstance) return;

  const payload = buildPayload({ type, code, message, data });

  try {

    // ✅ 1. user มาก่อน
    if (userId) {
      return ioInstance
        .to(`user:${String(userId)}`)
        .emit(EVENT_NAME, payload);
    }

    // ✅ 2. fallback socket
    if (socketId) {
      return ioInstance
        .to(socketId)
        .emit(EVENT_NAME, payload);
    }

    // ❌ 3. ไม่มีอะไรเลย → ไม่ยิง (กันพลาด)
    console.warn("⚠️ notifySmart: no target → skip");

  } catch (err) {
    console.error("Notifier error:", err);
  }
}