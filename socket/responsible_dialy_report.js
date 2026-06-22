import dbClient from "../services/dbserver/client.js";

/* =====================================
   REGISTER RESPONSIBLE DAILY REPORT SOCKET
===================================== */

export default function registerResponsibleDailyReportSocket(io, socket) {

  const API = "/api/app4/responsible-daily-report";

  /* =====================================
     RESPONSIBLE DAILY REPORT LIST
  ===================================== */

  socket.on("responsibleDailyReport:list", async (payload = {}, callback) => {

    const { id_unit } = payload;

    console.log("📥 responsibleDailyReport:list", id_unit);

    if (!id_unit) {

      callback?.({
        success: false,
        message: "id_unit is required"
      });

      return;

    }

    try {

      const room = `responsibleDailyReport:${id_unit}`;
      socket.join(room);

      console.log(`👥 socket joined room ${room}`);

      const { data } = await dbClient.get(API, {
        params: { id_unit }
      });

      const reports = Array.isArray(data?.data)
        ? data.data
        : [];

      callback?.({
        success: true,
        data: reports
      });

    } catch (err) {

      console.error("❌ responsibleDailyReport:list error:", err.message);

      callback?.({
        success: false,
        message: "Fetch responsible daily report failed"
      });

    }

  });


  /* =====================================
   RESPONSIBLE DAILY REPORT SEARCH
===================================== */

socket.on("responsibleDailyReport:search", async (payload = {}, callback) => {

  const { id_unit, schedule_date } = payload;

  console.log("🔎 responsibleDailyReport:search", payload);

  if (!id_unit) {

    callback?.({
      success: false,
      message: "id_unit is required"
    });

    return;

  }

  try {

    const { data } = await dbClient.get(`${API}/search`, {
      params: {
        id_unit,
        schedule_date
      }
    });

    const reports = Array.isArray(data?.data)
      ? data.data
      : [];

    callback?.({
      success: true,
      data: reports
    });

  } catch (err) {

    console.error("❌ responsibleDailyReport:search error:", err.message);

    callback?.({
      success: false,
      message: "Search responsible daily report failed"
    });

  }

});

  /* =====================================
     RESPONSIBLE DAILY REPORT DATES (COMBOBOX)
  ===================================== */

  socket.on("responsibleDailyReport:dates", async (payload = {}, callback) => {

    const { id_unit } = payload;

    console.log("📅 responsibleDailyReport:dates", id_unit);

    if (!id_unit) {

      callback?.({
        success: false,
        message: "id_unit is required"
      });

      return;

    }

    try {

      const { data } = await dbClient.get(`${API}/dates`, {
        params: { id_unit }
      });

      const dates = Array.isArray(data?.data)
        ? data.data
        : [];

      callback?.({
        success: true,
        data: dates
      });

    } catch (err) {

      console.error("❌ responsibleDailyReport:dates error:", err.message);

      callback?.({
        success: false,
        message: "Fetch schedule dates failed"
      });

    }

  });

}