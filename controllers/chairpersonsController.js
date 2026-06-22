/**
 * /controllers/app4/chairpersonsController.js
 */
import { notify, notifySmart } from "../realtime/notifier.js";
import dbClient from "../services/dbserver/client.js";

const API = "/api/app4/chairpersons";

class ChairpersonsController {

  /* ======================================================
     📄 VIEW PAGE
  ====================================================== */
  async view(req, res) {

    try {

      console.log("📄 VIEW Chairpersons page");

      const { data } = await dbClient.get(API);

      console.log("📦 API Response (view):", data);

      const chairpersons = data?.data || [];

      res.render("chairpersons", {
        title: "Chairpersons",
        chairpersons
      });

    } catch (err) {

      console.error("🔴 VIEW ERROR:", err.message);
      console.error("🔴 VIEW ERROR FULL:", err);

      res.render("chairpersons", {
        title: "Chairpersons",
        chairpersons: []
      });

    }

  }

  /* ======================================================
     📋 LIST
  ====================================================== */
  async list(req, res) {

    try {

      console.log("📥 LIST chairpersons");

      const { data } = await dbClient.get(API);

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
        "Unable to fetch chairpersons";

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

      console.log("🔍 FIND BY ID:", id);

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
        "Unable to fetch chairpersons";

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

      console.log("🔎 SEARCH NAME:", name);

      const { data } = await dbClient.get(`${API}/search/${name}`);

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
        "Unable to search chairpersons";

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

  const { chairpersons } = req.body;

  if (!Array.isArray(chairpersons)) {
    return res.status(400).json({
      success: false,
      message: "chairpersons array required"
    });
  }

  try {

    console.log("➕ ADD chairpersons:", chairpersons);

    const { data } = await dbClient.post(API, {
      chairpersons
    });

    console.log("📦 API Response (addNew):", data);

    // ✅ user ที่ login
    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "CHAIRPERSON_CREATE",
        message: `สร้างข้อมูลสำเร็จ (${chairpersons.length} รายการ)`,
        data: {
          count: chairpersons.length,
          ids: data?.data?.map?.(i => i.id) || []
        }
      });
    } else {
      console.warn("⚠️ Skip notify: missing user.id");
    }

    return res.json({
      success: true,
      message: "Chairpersons created",
      data: data?.data || null
    });

  } catch (err) {

    console.error("🔴 INSERT ERROR:", err.message);
    console.error("🔴 INSERT FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;
    const message =
      err.response?.data?.message ||
      "Unable to create chairpersons";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "CHAIRPERSON_CREATE_FAIL",
        message,
        data: {
          count: chairpersons.length
        }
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
  const { chairpersons } = req.body;

  if (!id || !Array.isArray(chairpersons)) {
    return res.status(400).json({
      success: false,
      message: "id and chairpersons array required"
    });
  }

  try {

    console.log("✏️ UPDATE ID:", id);
    console.log("✏️ UPDATE DATA:", chairpersons);

    const { data } = await dbClient.put(`${API}/${id}`, {
      chairpersons
    });

    console.log("📦 API Response (update):", data);

    // ✅ user ที่ login
    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "CHAIRPERSON_UPDATE",
        message: `อัปเดตข้อมูลสำเร็จ (ID: ${id})`,
        data: { id }
      });
    } else {
      console.warn("⚠️ Skip notify: missing user.id");
    }

    return res.json({
      success: true,
      message: "Chairpersons updated",
      data: data?.data || null
    });

  } catch (err) {

    console.error("🔴 UPDATE ERROR:", err.message);
    console.error("🔴 UPDATE FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;
    const message =
      err.response?.data?.message ||
      "Unable to update chairpersons";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "CHAIRPERSON_UPDATE_FAIL",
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

    console.log("🗑 DELETE ID:", id);

    await dbClient.delete(`${API}/${id}`);

    const userId = req.user?.id;

    if (!userId) {
      console.warn("⚠️ Missing user.id:", req.user);
    } else {
      notifySmart({
        userId,
        type: "success",
        code: "CHAIRPERSON_DELETE",
        message: `ลบข้อมูลสำเร็จ (ID: ${id})`,
        data: { id }
      });
    }

    return res.json({
      success: true,
      message: "Chairpersons deleted"
    });

  } catch (err) {

    console.error("🔴 DELETE ERROR:", err.message);
    console.error("🔴 DELETE FULL:", err?.response?.data || err);

    const status = err.response?.status || 500;
    const message =
      err.response?.data?.message ||
      "Unable to delete chairpersons";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "CHAIRPERSON_DELETE_FAIL",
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

export default new ChairpersonsController();