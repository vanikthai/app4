/**
 * ============================================================
 * FILE: /routes/register.js
 * DESCRIPTION:
 *   Route สำหรับสมัครผู้ใช้งาน (Register)
 *
 * PURPOSE:
 *   - แสดงหน้า register
 *   - รับข้อมูลจาก form
 *   - เรียก DB Server API ผ่าน service
 * ============================================================
 */

import express from "express";
import { registerUser } from "../services/dbserver/register.js";
import { notify } from "../realtime/notifier.js";
const router = express.Router();

/**
 * ============================================================
 * FUNCTION INDEX
 * ============================================================
 * 1. renderRegisterPage
 * 2. handleRegister
 * ============================================================
 */


/**
 * ============================================================
 * Notification Middleware (เพิ่มใหม่)
 * ============================================================
 */

function notifyRoute(message, type = "info") {

  return (req, res, next) => {

    notify({
      type,
      code: "REGISTER_EVENT",
      message,
      target: "role",
      role: "admin",
      data: {
        method: req.method,
        path: req.originalUrl
      }
    });

    next();

  };

}


/**
 * ============================================================
 * 1️⃣ GET /register
 * ============================================================
 */

router.get("/", notifyRoute("Register page opened"), renderRegisterPage);

function renderRegisterPage(req, res) {

  return res.render("register", {
    title: "Register User",
    success: null,
    message: null
  });

}


/**
 * ============================================================
 * 2️⃣ POST /register
 * ============================================================
 */

router.post("/", notifyRoute("User register attempt"), handleRegister);

async function handleRegister(req, res) {

  try {

    const { username, password } = req.body;

    if (!username || !password) {

      notify({
        type: "warning",
        code: "REGISTER_VALIDATION",
        message: "Register failed: username or password missing",
        target: "role",
        role: "admin"
      });

      return res.status(400).json({
        success: false,
        message: "Username and password required"
      });

    }

    /**
     * Call DB Server API
     */
    const data = await registerUser(username, password);

    notify({
      type: "success",
      code: "REGISTER_SUCCESS",
      message: `User registered: ${username}`,
      target: "role",
      role: "admin"
    });

    return res.json({
      success: true,
      message: "User registered successfully",
      data
    });

  } catch (error) {

    console.error("Register error:", error.message);

    notify({
      type: "error",
      code: "REGISTER_ERROR",
      message: error.message || "Register failed",
      target: "role",
      role: "admin"
    });

    return res.status(500).json({
      success: false,
      message: error.message || "Register failed"
    });

  }

}

export default router;