/**
 * FILE: /routes/db_server_connex.js
 * DESCRIPTION: Route สำหรับเชื่อมต่อ DB Server
 * PURPOSE:
 *   เรียก service dbserver/connect และแสดงผลผ่าน EJS
 */

import express from "express";
import { connectDBServer } from "../services/dbserver/connect.js";

const router = express.Router();

/**
 * ROUTE: GET /api/db/connect
 */
router.get("/connect", async (req, res) => {

  try {

    const data = await connectDBServer();

    return res.render("dbconnex", {
      title: "DB Server Connection",
      success: true,
      message: "DB Server Connected",
      data: data || null
    });

  } catch (error) {

    const errMsg = error?.message || error;

    console.error("DB SERVER CONNECTION FAILED:", errMsg);

    return res.status(500).render("dbconnex", {
      title: "DB Server Connection",
      success: false,
      message: "DB Server connection failed",
      error: errMsg
    });

  }

});

export default router;