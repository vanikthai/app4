/**
 * /controllers/app4/dailyScheduleController.js
 */

import { notify, notifySmart } from "../realtime/notifier.js";

import dbClient from "../services/dbserver/client.js";

const API = "/api/app4/schedule";

class DailyScheduleController {

/* ======================================================
   📄 VIEW PAGE
====================================================== */
async view(req, res) {

  try {

    console.log("📄 VIEW Daily Schedule page");

    const page = Number(req.query.page) || 1;
    const limit = 20;
    const id_user = Number(req.query.id_user);

    if (!id_user) {
      console.error("❌ id_user is missing");
      throw new Error("id_user is required");
    }

    console.log("🔎 Request Params:", {
      id_user,
      page,
      limit
    });

    const { data } = await dbClient.get(API, {
      params: {
        id_user,
        page,
        limit
      }
    });

    console.log("📦 API Response (view):", data);

    const schedules = data?.data || [];

    res.render("dailySchedule", {
      title: "Daily Schedule",
      schedules,
      page: data?.page || 1,
      total_pages: data?.total_pages || 1,
      total: data?.total || 0
    });

  } catch (err) {

    console.error("🔴 VIEW ERROR:", err.message);
    console.error("🔴 VIEW ERROR FULL:", err?.response?.data || err);

    res.render("dailySchedule", {
      title: "Daily Schedule",
      schedules: [],
      page: 1,
      total_pages: 1,
      total: 0
    });

  }

}

/* ======================================================
   📋 LIST
====================================================== */

async list(req, res) {

  console.log("=================================");
  console.log("📥 LIST schedules HIT");
  console.log("Method :", req.method);
  console.log("URL    :", req.originalUrl);
  console.log("Query  :", req.query);
  console.log("=================================");

  try {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const id_unit = Number(req.query.id_unit);

    if (!id_unit) {
      console.error("❌ id_unit is missing");
      return res.status(400).json({
        success: false,
        message: "id_unit is required"
      });
    }

    console.log("🔎 Parsed Params:", {
      id_unit,
      page,
      limit
    });

    console.log("📡 CALL INTERNAL API → /api/app4/schedule");

    const response = await dbClient.get("/api/app4/schedule", {
      params: {
        id_unit,
        page,
        limit
      }
    });

    console.log("📦 RAW API RESPONSE:", response.data);

    const data = response?.data;

    res.json({
      success: true,
      data: data?.data || [],
      page: data?.page || 1,
      total_pages: data?.total_pages || 1,
      total: data?.total || 0
    });

  } catch (err) {

    console.error("🔴 LIST ERROR MESSAGE:", err.message);
    console.error("🔴 LIST ERROR STATUS :", err?.response?.status);
    console.error("🔴 LIST ERROR DATA   :", err?.response?.data);

    const status = err?.response?.status || 500;

    const message =
      err?.response?.data?.message ||
      "Unable to fetch schedule";

    res.status(status).json({
      success: false,
      message
    });

  }

}
  /* ======================================================
     🔍 FIND BY ID
  ====================================================== */
  async findById(req, res) {

    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "id is required"
      });
    }

    try {

      console.log("🔍 FIND SCHEDULE BY ID:", id);

      const { data } = await dbClient.get(`${API}/${id}`);

      console.log("📦 API Response (findById):", data);

      res.json({
        success: true,
        data: data?.data || null
      });

    } catch (err) {

      console.error("🔴 FIND BY ID ERROR:", err.message);
      console.error("🔴 FIND BY ID FULL:", err?.response?.data || err);

      const status = err.response?.status || 500;

      const message =
        err.response?.data?.message ||
        "Schedule not found";

      res.status(status).json({
        success: false,
        message
      });

    }

  }

  /* ======================================================
     🔍 FIND BY NAME
  ====================================================== */
  async findByName(req, res) {

    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "name is required"
      });
    }

    try {

      console.log("🔎 SEARCH SCHEDULE NAME:", name);

      const { data } = await dbClient.get(
        `${API}/search/${encodeURIComponent(name)}`
      );

      console.log("📦 API Response (findByName):", data);

      res.json({
        success: true,
        data: data?.data || []
      });

    } catch (err) {

      console.error("🔴 SEARCH ERROR:", err.message);
      console.error("🔴 SEARCH FULL:", err?.response?.data || err);

      const status = err.response?.status || 500;

      const message =
        err.response?.data?.message ||
        "Search failed";

      res.status(status).json({
        success: false,
        message
      });

    }

  }

  /* ======================================================
   ➕ ADD NEW
====================================================== */
async addNew(req, res) {

  if (!req.body || typeof req.body !== "object") {
    return res.status(400).json({
      success: false,
      message: "Invalid schedule data"
    });
  }

  try {

    console.log("➕ ADD schedule:", req.body);

    const { data } = await dbClient.post(API, req.body);

    console.log("📦 API Response (addNew):", data);

    // ✅ user ที่ login
    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "SCHEDULE_CREATE",
        message: "สร้างตารางงานสำเร็จ",
        data: {
          id: data?.data?.id || null
        }
      });
    } else {
      console.warn("⚠️ Skip notify: missing user.id");
    }

    return res.json({
      success: true,
      message: "Schedule created",
      data: data?.data || null
    });

  } catch (err) {

    console.error("🔴 INSERT ERROR:", err.message);
    console.error("🔴 INSERT FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;

    const message =
      err.response?.data?.message ||
      "Unable to create schedule";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "SCHEDULE_CREATE_FAIL",
        message,
        data: null
      });
    }

    return res.status(status).json({
      success: false,
      message
    });

  }

}


  /* ======================================================
     ✏️ UPDATE
  ====================================================== */
  async update(req, res) {

    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "id is required"
      });
    }

    try {

      console.log("✏️ UPDATE SCHEDULE ID:", id);
      console.log("✏️ UPDATE DATA:", req.body);

      const { data } = await dbClient.put(`${API}/${id}`, req.body);

      console.log("📦 API Response (update):", data);

      res.json({
        success: true,
        message: "Schedule updated",
        data: data?.data || null
      });

    } catch (err) {

      console.error("🔴 UPDATE ERROR:", err.message);
      console.error("🔴 UPDATE FULL:", err?.response?.data || err);

      const status = err.response?.status || 500;

      const message =
        err.response?.data?.message ||
        "Unable to update schedule";

      res.status(status).json({
        success: false,
        message
      });

    }

  }

 /* ======================================================
   🗑 DELETE
====================================================== */
async delete(req, res) {

  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "id is required"
    });
  }

  try {

    console.log("🗑 DELETE SCHEDULE ID:", id);

    await dbClient.delete(`${API}/${id}`);

    // ✅ user ที่ login
    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "SCHEDULE_DELETE",
        message: `ลบตารางงานสำเร็จ (ID: ${id})`,
        data: { id }
      });
    } else {
      console.warn("⚠️ Skip notify: missing user.id");
    }

    return res.json({
      success: true,
      message: "Schedule deleted"
    });

  } catch (err) {

    console.error("🔴 DELETE ERROR:", err.message);
    console.error("🔴 DELETE FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;

    const message =
      err.response?.data?.message ||
      "Unable to delete schedule";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "SCHEDULE_DELETE_FAIL",
        message,
        data: { id }
      });
    }

    return res.status(status).json({
      success: false,
      message
    });

  }

}

/* ======================================================
   📄 COPY SCHEDULE
====================================================== */
async copy(req, res) {

  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "id is required"
    });
  }

  try {

    console.log("📄 COPY SCHEDULE ID:", id);

    const { data } = await dbClient.post(`${API}/${id}/copy`);

    console.log("📦 API Response (copy):", data);

    // ✅ user ที่ login
    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "SCHEDULE_COPY",
        message: `คัดลอกตารางงานสำเร็จ (ID: ${id})`,
        data: {
          sourceId: id,
          newId: data?.data?.id || null
        }
      });
    } else {
      console.warn("⚠️ Skip notify: missing user.id");
    }

    return res.json({
      success: true,
      message: "Schedule copied",
      data: data?.data || null
    });

  } catch (err) {

    console.error("🔴 COPY ERROR:", err.message);
    console.error("🔴 COPY FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;

    const message =
      err.response?.data?.message ||
      "Unable to copy schedule";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "SCHEDULE_COPY_FAIL",
        message,
        data: { id }
      });
    }

    return res.status(status).json({
      success: false,
      message
    });

  }

}

}

export default new DailyScheduleController();