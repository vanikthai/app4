/**
 * /controllers/app4/participantsController.js
 */
import { notify, notifySmart } from "../realtime/notifier.js";
import dbClient from "../services/dbserver/client.js";

const API = "/api/app4/participants";

class ParticipantsController {

  /* ======================================================
     📋 LIST
  ====================================================== */
  async list(req, res) {

    try {

      console.log("📋 LIST participants");

      const { data } = await dbClient.get(API);

      res.json({
        success: true,
        data: data?.data ?? []
      });

    } catch (err) {

      console.error("🔴 LIST ERROR:", err.response?.data || err.message);

      const status = err.response?.status || 500;

      res.status(status).json({
        success: false,
        message: err.response?.data?.message || "Unable to fetch participants"
      });

    }

  }

  /* ======================================================
     🔍 FIND BY ID
  ====================================================== */
  async findById(req, res) {

    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required"
      });
    }

    try {

      console.log("🔍 FIND participant ID:", id);

      const { data } = await dbClient.get(`${API}/${id}`);

      res.json({
        success: true,
        data: data?.data ?? null
      });

    } catch (err) {

      console.error("🔴 FIND ERROR:", err.response?.data || err.message);

      const status = err.response?.status || 500;

      res.status(status).json({
        success: false,
        message: err.response?.data?.message || "Participants not found"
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

      console.log("🔎 SEARCH participant:", name);

      const { data } = await dbClient.get(`${API}/search/${name}`);

      res.json({
        success: true,
        data: data?.data ?? []
      });

    } catch (err) {

      console.error("🔴 SEARCH ERROR:", err.response?.data || err.message);

      const status = err.response?.status || 500;

      res.status(status).json({
        success: false,
        message: err.response?.data?.message || "Unable to search participants"
      });

    }

  }
/* ======================================================
   ➕ ADD NEW
====================================================== */
async addNew(req, res) {

  console.log("📥 Participants CREATE BODY:", req.body);

  const { participants } = req.body;

  if (!Array.isArray(participants)) {
    return res.status(400).json({
      success: false,
      message: "participants array required"
    });
  }

  try {

    const { data } = await dbClient.post(API, {
      participants
    });

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "PARTICIPANTS_CREATE",
        message: `เพิ่มผู้เข้าร่วมสำเร็จ (${participants.length} รายการ)`,
        data: {
          count: participants.length
        }
      });
    }

    return res.json({
      success: true,
      message: "Participants created",
      data: data?.data ?? null
    });

  } catch (err) {

    console.error("🔴 CREATE ERROR:", err.response?.data || err.message);

    const status = err.response?.status || 500;
    const message = err.response?.data?.message || "Unable to create participants";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "PARTICIPANTS_CREATE_FAIL",
        message,
        data: {
          count: participants.length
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

  const id = Number(req.params.id);

  console.log("✏️ UPDATE participants ID:", id);
  console.log("✏️ UPDATE BODY:", req.body);

  const { participants } = req.body;

  if (!id || !Array.isArray(participants)) {
    return res.status(400).json({
      success: false,
      message: "Valid id and participants array required"
    });
  }

  try {

    const { data } = await dbClient.put(`${API}/${id}`, {
      participants
    });

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "PARTICIPANTS_UPDATE",
        message: `อัปเดตผู้เข้าร่วมสำเร็จ (ID: ${id})`,
        data: { id }
      });
    }

    return res.json({
      success: true,
      message: "Participants updated",
      data: data?.data ?? null
    });

  } catch (err) {

    console.error("🔴 UPDATE ERROR:", err.response?.data || err.message);

    const status = err.response?.status || 500;
    const message = err.response?.data?.message || "Unable to update participants";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "PARTICIPANTS_UPDATE_FAIL",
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

  const id = Number(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Valid id is required"
    });
  }

  try {

    console.log("🗑 DELETE participant:", id);

    await dbClient.delete(`${API}/${id}`);

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "PARTICIPANTS_DELETE",
        message: `ลบผู้เข้าร่วมสำเร็จ (ID: ${id})`,
        data: { id }
      });
    }

    return res.json({
      success: true,
      message: "Participants deleted"
    });

  } catch (err) {

    console.error("🔴 DELETE ERROR:", err.response?.data || err.message);

    const status = err.response?.status || 500;
    const message = err.response?.data?.message || "Unable to delete participants";

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "PARTICIPANTS_DELETE_FAIL",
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

export default new ParticipantsController();