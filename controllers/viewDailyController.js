/**
 * /controllers/app4/viewDailyController.js
 */

import { notify, notifySmart } from "../realtime/notifier.js";
import dbClient from "../services/dbserver/client.js";

const API = "/api/app4/view-daily";

class ViewDailyController {

  /* ======================================================
     📄 VIEW PAGE
  ====================================================== */
  async view(req, res) {

    const { id_unit } = req.params;

    try {

      console.log("📄 VIEW Daily Schedule page");

      const { data } = await dbClient.get(`${API}/${id_unit}`);

      console.log("📦 API Response (view):", data);

      const schedules = data?.data || [];

      res.render("view_daily", {
        title: "Daily Schedule",
        schedules
      });

    } catch (err) {

      console.error("🔴 VIEW ERROR:", err.message);
      console.error("🔴 VIEW ERROR FULL:", err);

      res.render("view_daily", {
        title: "Daily Schedule",
        schedules: []
      });

    }

  }

  /* ======================================================
     📋 LIST (API FOR AJAX)
  ====================================================== */
  async list(req, res) {

    const { id_unit } = req.params;

    if (!id_unit) {
      return res.status(400).json({
        success: false,
        message: "id_unit is required"
      });
    }

    try {

      console.log("📥 LIST Daily Schedule for unit:", id_unit);

      const { data } = await dbClient.get(`${API}/${id_unit}`);

      console.log("📦 API Response (list):", data);

      res.json({
        success: true,
        data: data?.data || []
      });

    } catch (err) {

      console.error("🔴 LIST ERROR:", err.message);
      console.error("🔴 LIST ERROR FULL:", err?.response?.data || err);

      const status = err.response?.status || 500;
      const message =
        err.response?.data?.message ||
        "Unable to fetch daily schedule";

      res.status(status).json({
        success: false,
        message
      });

    }

  }
/* ======================================================
   🔄 UPDATE STATUS
====================================================== */
async updateStatus(req, res) {

  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "id is required"
    });
  }

  if (!req.body?.status) {
    return res.status(400).json({
      success: false,
      message: "status is required"
    });
  }

  // ✅ user ที่ login
  const userId = req.user?.id;

  try {

    console.log("🔄 UPDATE STATUS:", id, req.body);

    const { data } = await dbClient.patch(
      `${API}/${id}/status`,
      req.body
    );

    console.log("📦 API Response (updateStatus):", data);

    // ✅ SUCCESS NOTIFY (เพิ่มตรงนี้)
    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "SCHEDULE_STATUS_UPDATED",
        message: `อัปเดตสถานะสำเร็จ (${req.body.status})`,
        data: { id, status: req.body.status }
      });
    } else {
      console.warn("⚠️ Skip notify: missing user.id");
    }

    return res.json({
      success: true,
      message: "Status updated",
      data: data?.data || null
    });

  } catch (err) {

    console.error("🔴 UPDATE STATUS ERROR:", err.message);

    const statusCode = err.response?.status || 500;
    const message =
      err.response?.data?.message ||
      "Unable to update status";

    // ❌ ERROR NOTIFY (เพิ่มตรงนี้)
    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "SCHEDULE_STATUS_UPDATE_FAIL",
        message,
        data: { id }
      });
    }

    return res.status(statusCode).json({
      success: false,
      message
    });

  }

}
/* ======================================================
   📅 GET SCHEDULE DATES (FOR COMBOBOX)
====================================================== */
async dates(req, res) {

  const { id_unit } = req.params;

  if (!id_unit) {
    return res.status(400).json({
      success: false,
      message: "id_unit is required"
    });
  }

  try {

    console.log("📅 GET Schedule Dates for unit:", id_unit);

    const { data } = await dbClient.get(
      `${API}/${id_unit}/dates`
    );

    console.log("📦 API Response (dates):", data);

    res.json({
      success: true,
      data: data?.data || []
    });

  } catch (err) {

    console.error("🔴 DATES ERROR:", err.message);
    console.error("🔴 DATES FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;

    res.status(status).json({
      success: false,
      message:
        err.response?.data?.message ||
        "Unable to fetch schedule dates"
    });

  }

}

/* ======================================================
   📋 VIEW DAILY SCHEDULE BY DATE
====================================================== */
async viewByDate(req, res) {

  const { id_unit, schedule_date } = req.params;

  if (!id_unit) {
    return res.status(400).json({
      success: false,
      message: "id_unit is required"
    });
  }

  if (!schedule_date) {
    return res.status(400).json({
      success: false,
      message: "schedule_date is required"
    });
  }

  try {

    console.log(
      "📥 VIEW Schedule by date:",
      id_unit,
      schedule_date
    );

    const { data } = await dbClient.get(
      `${API}/${id_unit}/date/${schedule_date}`
    );

    console.log("📦 API Response (viewByDate):", data);

    res.json({
      success: true,
      data: data?.data || []
    });

  } catch (err) {

    console.error("🔴 VIEW BY DATE ERROR:", err.message);
    console.error("🔴 VIEW BY DATE FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;

    res.status(status).json({
      success: false,
      message:
        err.response?.data?.message ||
        "Unable to fetch daily schedule by date"
    });

  }

}


}



export default new ViewDailyController();