import dbClient from "../services/dbserver/client.js";
import { notifySmart } from "../realtime/notifier.js";

/* =====================================
   REGISTER APP4 SOCKET EVENTS
===================================== */

export default function registerApiApp4(io, socket) {

  /* =====================================
     SCHEDULE LIST
  ===================================== */

  socket.on("schedule:list", async () => {

    console.log("📥 socket schedule:list");

    try {

      const { data } = await dbClient.get("/api/app4/schedule");

      socket.emit("schedule:list", data?.data || []);

    } catch (err) {

      console.error("❌ schedule:list error:", err.message);

      socket.emit("schedule:list", []);

    }

  });


 /* =====================================
   SCHEDULE CREATE
===================================== */

socket.on("schedule:create", async (payload, callback) => {

  console.log("📥 socket schedule:create", payload);

  try {

    const { data } = await dbClient.post("/api/app4/schedule", payload);

    const schedule = data?.data || payload;

    // 🔥 notify เฉพาะ user
    const userId = socket.userId;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "SCHEDULE_CREATE",
        message: "สร้างตารางงานสำเร็จ",
        data: {
          id: schedule?.id || null,
          id_unit: schedule?.id_unit || null
        }
      });
    } else {
      console.warn("⚠️ socket: missing userId");
    }

    // 🔁 emit เหมือนเดิม
    io.emit("schedule:create", schedule);

    io.emit("daily:reload", {
      id_unit: schedule.id_unit,
    });

    callback?.({
      success: true,
      data: schedule
    });

  } catch (err) {

    console.error("❌ schedule create error:", err.message);

    // 🔥 notify error
    const userId = socket.userId;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "SCHEDULE_CREATE_FAIL",
        message: "ไม่สามารถสร้างตารางงานได้",
        data: payload
      });
    }

    callback?.({
      success: false,
      message: "Create schedule failed"
    });

  }

});

  /* =====================================
   SCHEDULE DELETE
===================================== */

socket.on("schedule:delete", async ({ id }) => {

  if (!id) return;

  console.log("🗑 socket delete schedule:", id);

  try {

    await dbClient.delete(`/api/app4/schedule/${id}`);

    // 🔥 notify เฉพาะ user
    const userId = socket.userId;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "SCHEDULE_DELETE",
        message: `ลบตารางงานสำเร็จ (ID: ${id})`,
        data: { id }
      });
    } else {
      console.warn("⚠️ socket: missing userId");
    }

    // 🔁 emit เหมือนเดิม
    io.emit("schedule:delete", { id });
    io.emit("daily:reload");

  } catch (err) {

    console.error("❌ schedule delete error:", err.message);

    // 🔥 notify error
    const userId = socket.userId;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "SCHEDULE_DELETE_FAIL",
        message: "ไม่สามารถลบตารางงานได้",
        data: { id }
      });
    }

  }

});

/* =====================================
   SCHEDULE UPDATE STATUS
===================================== */
socket.on("schedule:update_status", async (data) => {

  const id = data.id;
  const payload = data.payload || data;

  if (!id || !payload?.status) {
    console.warn("❌ invalid socket data:", data);
    return;
  }

  console.log("🔄 socket update status:", id, payload);

  try {

    await dbClient.patch(`/api/app4/schedule/${id}/status`, payload);

    // 🔁 update ตาราง
    io.emit("schedule:update_status", {
      id,
      ...payload
    });
    // ✅ 🔥 เพิ่มบรรทัดนี้
    io.emit("daily:reload");

    // ✅ 🔥 เพิ่มตรงนี้ (แจ้งเตือน)
    io.emit("system:notify", {
      type: "success",
      code: "SCHEDULE_STATUS_UPDATED",
      message: `📢: อัปเดตสถานะ (${payload.status})`,
      data: { id },
      time: Date.now()
    });

  } catch (err) {

    console.error("❌ schedule status update error:", err.message);

    // ❌ error notify
    io.emit("system:notify", {
      type: "error",
      code: "SCHEDULE_STATUS_UPDATE_FAIL",
      message: "📢: ไม่สามารถอัปเดตสถานะได้",
      data: { id },
      time: Date.now()
    });

  }

});


  /* =====================================
     DAILY VIEW
  ===================================== */

  socket.on("daily:list", async (payload = {}) => {

    const { id_unit } = payload;

    console.log("📥 socket daily:list unit:", id_unit);

    if (!id_unit) {
      socket.emit("daily:list", []);
      return;
    }

    try {

      const { data } = await dbClient.get(`/api/app4/view-daily/${id_unit}`);

      socket.emit("daily:list", data?.data || []);

    } catch (err) {

      console.error("❌ daily:list error:", err.message);

      socket.emit("daily:list", []);

    }

  });

  /* =====================================
   SCHEDULE FIND BY DAILY_ID
===================================== */

socket.on("schedule:find", async ({ daily_id }, callback) => {

  if (!daily_id) {
    callback?.({
      success: false,
      message: "daily_id is required"
    });
    return;
  }

  console.log("🔍 socket schedule:find", daily_id);

  try {

    const { data } = await dbClient.get(
      `/api/app4/schedule/${daily_id}`
    );

    callback?.({
      success: true,
      data: data?.data || null
    });

  } catch (err) {

    console.error("❌ schedule find error:", err.message);

    callback?.({
      success: false,
      message: "Schedule not found"
    });

  }

});

/* =====================================
   SCHEDULE UPDATE
===================================== */

socket.on("schedule:update", async ({ daily_id, payload }, callback) => {

  console.log("=================================");
  console.log("📡 SOCKET EVENT: schedule:update");
  console.log("📥 RAW DATA RECEIVED:", { daily_id, payload });
  console.log("=================================");

  if (!daily_id) {

    console.warn("⚠️ UPDATE BLOCKED: daily_id missing");

    callback?.({
      success: false,
      message: "daily_id is required"
    });

    return;
  }

  console.log("✏️ UPDATE REQUEST");
  console.log("📌 daily_id:", daily_id);
  console.log("📦 payload:", payload);

  try {

    console.log("🌐 CALL API:");
    console.log(`PUT /api/app4/schedule/${daily_id}`);

    const { data } = await dbClient.put(
      `/api/app4/schedule/${daily_id}`,
      payload
    );

    console.log("✅ API RESPONSE:", data);

    const schedule = data?.data || payload;

    console.log("📤 EMIT EVENT: schedule:update");
    console.log("📤 schedule:", schedule);

    io.emit("schedule:update", schedule);

    console.log("📤 EMIT EVENT: daily:reload");

    io.emit("daily:reload", {
      id_unit: schedule.id_unit
    });

    callback?.({
      success: true,
      data: schedule
    });

    console.log("✅ UPDATE SUCCESS");

  } catch (err) {

    console.error("❌ UPDATE ERROR");
    console.error("message:", err.message);

    if (err.response) {
      console.error("API RESPONSE ERROR:", err.response.data);
    }

    callback?.({
      success: false,
      message: "Update schedule failed"
    });

  }

});

/* =====================================
   DAILY DATES (COMBOBOX)
===================================== */

socket.on("daily:dates", async ({ id_unit } = {}) => {

  console.log("📥 socket daily:dates unit:", id_unit);

  if (!id_unit) {
    socket.emit("daily:dates", []);
    return;
  }

  try {

    const { data } = await dbClient.get(
      `/api/app4/view-daily/${id_unit}/dates`
    );

    socket.emit("daily:dates", data?.data || []);

  } catch (err) {

    console.error("❌ daily:dates error:", err.message);

    socket.emit("daily:dates", []);

  }

});

/* =====================================
   DAILY VIEW BY DATE
===================================== */

socket.on("daily:byDate", async ({ id_unit, schedule_date } = {}) => {

  console.log("📥 socket daily:byDate:", id_unit, schedule_date);

  if (!id_unit || !schedule_date) {
    socket.emit("daily:byDate", []);
    return;
  }

  try {

    const { data } = await dbClient.get(
      `/api/app4/view-daily/${id_unit}/date/${schedule_date}`
    );

    socket.emit("daily:byDate", data?.data || []);

  } catch (err) {

    console.error("❌ daily:byDate error:", err.message);

    socket.emit("daily:byDate", []);

  }

});

/* =====================================
   SCHEDULE COPY
===================================== */

socket.on("schedule:copy", async ({ id }, callback) => {

  if (!id) {

    callback?.({
      success: false,
      message: "id is required"
    });

    return;
  }

  console.log("📄 socket copy schedule:", id);

  try {

    const { data } = await dbClient.post(
      `/api/app4/schedule/${id}/copy`
    );

    const result = data?.data || null;

    console.log("📦 copy result:", result);

    // 🔥 notify เฉพาะ user
    const userId = socket.userId;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "SCHEDULE_COPY",
        message: `คัดลอกตารางงานสำเร็จ (ID: ${id})`,
        data: {
          sourceId: id,
          newId: result?.id || null
        }
      });
    } else {
      console.warn("⚠️ socket: missing userId");
    }

    /* realtime broadcast */
    io.emit("schedule:copy", result);
    io.emit("daily:reload");

    callback?.({
      success: true,
      data: result
    });

  } catch (err) {

    console.error("❌ schedule copy error:", err.message);

    // 🔥 notify error
    const userId = socket.userId;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "SCHEDULE_COPY_FAIL",
        message: "ไม่สามารถคัดลอกตารางงานได้",
        data: { id }
      });
    }

    callback?.({
      success: false,
      message: "Copy schedule failed"
    });

  }

});

/* =====================================
   SCHEDULE PAGE UPDATE (REALTIME)
===================================== */

for (let page = 1; page <= 9; page++) {

  socket.on(`schedule:page${page}`, async ({ daily_id, payload }, callback) => {

    try {

      const { data } = await dbClient.patch(
        `/api/app4/schedule/${daily_id}/page${page}`,
        payload
      );

      const schedule = data?.data || payload;

      /* broadcast update page */
      io.emit(`schedule:page${page}`, {
        daily_id,
        payload: schedule
      });

      /* refresh viewer */
      io.emit("daily:reload", {
        id_unit: schedule.id_unit
      });

      callback?.({
        success: true,
        data: schedule
      });

    } catch (err) {

      console.error(`❌ schedule:page${page} error:`, err.message);

      callback?.({
        success: false,
        message: "Update failed"
      });

    }

  });

}
}