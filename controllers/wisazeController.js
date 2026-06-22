/**
 * /controllers/app4/wisazeController.js
 */

import dbClient from "../services/dbserver/client.js";

const API = "/api/app4/schedule";

function ensureJSON(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}

class WisazeController {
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

  // ✅ ใช้ทั้ง object เหมือน page9
  if (!req.body?.status) {
    return res.status(400).json({
      success: false,
      message: "status is required"
    });
  }

  try {

    console.log("🔄 UPDATE STATUS:", id, req.body);

    // ✅ เหมือน page9 เป๊ะ (pass-through)
    const { data } = await dbClient.patch(
      `${API}/${id}/status`,
      req.body
    );

    console.log("📦 API Response (updateStatus):", data);

    return res.json({
      success: true,
      message: "Status updated",
      data: data?.data || null
    });

  } catch (err) {

    console.error("🔴 UPDATE STATUS ERROR:", err.message);
    console.error("🔴 UPDATE STATUS FULL:", err?.response?.data || err);

    const statusCode = err.response?.status || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        err.response?.data?.message ||
        "Unable to update status"
    });

  }

}

/* ======================================================
   🔄 PAGE1
====================================================== */

async page1(req, res) {

  const { id } = req.params;

  try {

    const { data } = await dbClient.patch(
      `${API}/${id}/page1`,
      req.body
    );

    res.json({
      success: true,
      message: "Page1 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page1 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE2
====================================================== */

async page2(req, res) {

  const { id } = req.params;

  try {

    const { data } = await dbClient.patch(
      `${API}/${id}/page2`,
      req.body
    );

    res.json({
      success: true,
      message: "Page2 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page2 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE3 (JSON: chairpersons)
====================================================== */
async page3(req, res) {

  const { id } = req.params;

  try {

    const body = {
      participants: ensureJSON(req.body.participants)
    };

    const { data } = await dbClient.patch(
      `${API}/${id}/page3`,
      body
    );

    res.json({
      success: true,
      message: "Page3 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page3 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE4 (JSON: participants)
====================================================== */
async page4(req, res) {

  const { id } = req.params;

  try {

    const body = {
      chairpersons: ensureJSON(req.body.chairpersons)
    };

    const { data } = await dbClient.patch(
      `${API}/${id}/page4`,
      body
    );

    res.json({
      success: true,
      message: "Page4 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page4 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE5
====================================================== */

async page5(req, res) {

  const { id } = req.params;

  try {

    const { data } = await dbClient.patch(
      `${API}/${id}/page5`,
      req.body
    );

    res.json({
      success: true,
      message: "Page5 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page5 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE6
====================================================== */

async page6(req, res) {

  const { id } = req.params;

  try {

    const { data } = await dbClient.patch(
      `${API}/${id}/page6`,
      req.body
    );

    res.json({
      success: true,
      message: "Page6 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page6 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE7 (JSON: responsible_departments)
====================================================== */

async page7(req, res) {

  const { id } = req.params;

  try {

    const body = {
      responsible_departments: ensureJSON(req.body.responsible_departments)
    };

    const { data } = await dbClient.patch(
      `${API}/${id}/page7`,
      body
    );

    res.json({
      success: true,
      message: "Page7 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page7 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE8 (JSON: related_departments)
====================================================== */

async page8(req, res) {

  const { id } = req.params;

  try {

    const body = {
      related_departments: ensureJSON(req.body.related_departments)
    };

    const { data } = await dbClient.patch(
      `${API}/${id}/page8`,
      body
    );

    res.json({
      success: true,
      message: "Page8 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page8 update failed"
    });

  }

}

/* ======================================================
   🔄 PAGE9
====================================================== */

async page9(req, res) {

  const { id } = req.params;

  try {

    const { data } = await dbClient.patch(
      `${API}/${id}/page9`,
      req.body
    );

    res.json({
      success: true,
      message: "Page9 updated",
      data: data?.data || null
    });

  } catch (err) {

    res.status(err.response?.status || 500).json({
      success: false,
      message: err.response?.data?.message || "Page9 update failed"
    });

  }

}

}

export default new WisazeController();