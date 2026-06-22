/**
 * /controllers/app4/responsible_dialy_report.js
 */

import dbClient from "../services/dbserver/client.js";

const API = "/api/app4/responsible-daily-report";

class ResponsibleDailyReportController {

/* ======================================================
   📄 VIEW PAGE
====================================================== */
async view(req, res) {

  try {

    console.log("📄 VIEW Responsible Daily Report page");

    res.render("responsible_daily_report", {
      title: "Responsible Daily Report",
      user: req.user,
      reports: []
    });

  } catch (err) {

    console.error("🔴 VIEW ERROR:", err.message);

    if (!res.headersSent) {
      res.render("responsible_daily_report", {
        title: "Responsible Daily Report",
        user: req.user,
        reports: []
      });
    }

  }

}

/* ======================================================
   📋 LIST
====================================================== */
async list(req, res) {

  console.log("=================================");
  console.log("📥 LIST responsible daily report HIT");
  console.log("Method :", req.method);
  console.log("URL    :", req.originalUrl);
  console.log("Query  :", req.query);
  console.log("=================================");

  try {

    const id_unit = Number(req.query.id_unit);

    if (!id_unit) {

      console.error("❌ id_unit is missing");

      return res.status(400).json({
        success: false,
        message: "id_unit is required"
      });

    }

    console.log("🔎 Parsed Params:", { id_unit });

    console.log("📡 CALL INTERNAL API →", API);

    const response = await dbClient.get(API, {
      params: { id_unit }
    });

    console.log("📦 RAW API RESPONSE:", response?.data);

    res.json({
      success: true,
      data: response?.data?.data || []
    });

  } catch (err) {

    console.error("🔴 LIST ERROR MESSAGE:", err.message);
    console.error("🔴 LIST ERROR STATUS :", err?.response?.status);
    console.error("🔴 LIST ERROR DATA   :", err?.response?.data);
    console.error("🔴 LIST ERROR FULL   :", err);

    const status = err?.response?.status || 500;

    const message =
      err?.response?.data?.message ||
      "Unable to fetch responsible daily report";

    res.status(status).json({
      success: false,
      message
    });

  }

}

/* ======================================================
   🔎 SEARCH BY DATE
====================================================== */
async search(req, res) {

  console.log("=================================");
  console.log("🔎 SEARCH responsible daily report");
  console.log("Query:", req.query);
  console.log("=================================");

  try {

    const id_unit = Number(req.query.id_unit);

    const schedule_date =
      req.query.schedule_date && req.query.schedule_date.trim()
        ? req.query.schedule_date.trim()
        : null;

    if (!id_unit) {

      return res.status(400).json({
        success: false,
        message: "id_unit is required"
      });

    }

    const response = await dbClient.get(`${API}/search`, {
      params: {
        id_unit,
        schedule_date
      }
    });

    res.json({
      success: true,
      data: response?.data?.data || []
    });

  } catch (err) {

    console.error("🔴 SEARCH ERROR:", err.message);

    const status = err?.response?.status || 500;

    res.status(status).json({
      success: false,
      message:
        err?.response?.data?.message ||
        "Unable to search responsible daily report"
    });

  }

}

/* ======================================================
   📅 GET SCHEDULE DATES (FOR COMBOBOX)
====================================================== */
async getScheduleDates(req, res) {

  console.log("=================================");
  console.log("📅 GET SCHEDULE DATES");
  console.log("Query:", req.query);
  console.log("=================================");

  try {

    const id_unit = Number(req.query.id_unit);

    if (!id_unit) {

      return res.status(400).json({
        success: false,
        message: "id_unit is required"
      });

    }

    const response = await dbClient.get(`${API}/dates`, {
      params: { id_unit }
    });

    res.json({
      success: true,
      data: response?.data?.data || []
    });

  } catch (err) {

    console.error("🔴 GET SCHEDULE DATES ERROR:", err.message);

    const status = err?.response?.status || 500;

    res.status(status).json({
      success: false,
      message:
        err?.response?.data?.message ||
        "Unable to fetch schedule dates"
    });

  }

}

}


export default new ResponsibleDailyReportController();