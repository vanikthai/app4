// routes/user_online.js

/**
 * ============================================================
 * User Online Router
 * ============================================================
 */

import express from "express";
import UserOnlineController from "../controllers/userOnlineController.js";
import { notify } from "../realtime/notifier.js";

const router = express.Router();

/**
 * ============================================================
 * Notification Middleware
 * ============================================================
 */
function notifyRoute(message, type = "info") {

  return (req, res, next) => {

    const filePath = new URL(import.meta.url).pathname;

    console.log("🔔 notifyRoute triggered");
    console.log("📄 File :", filePath);
    console.log("📡 Route:", req.method, req.originalUrl);
    console.log("💬 Message:", message);

    notify({
      type,
      code: "ROUTE_EVENT",
      message,
      target: "role",
      role: "admin",
      data: {
        file: filePath,
        method: req.method,
        path: req.originalUrl
      }
    });

    next();

  };

}

/**
 * ============================================================
 * Debug Middleware
 * ============================================================
 */
router.use((req, res, next) => {

  console.log("=================================");
  console.log("🟢 UserOnline Route Hit");
  console.log("Method :", req.method);
  console.log("Path   :", req.originalUrl);
  console.log("Params :", req.params);
  console.log("Body   :", req.body || {});
  console.log("Session:", req.session);
  console.log("User   :", req.user);
  console.log("=================================");

  notify({
    type: "info",
    code: "USER_ONLINE_ROUTE_ACCESS",
    message: "UserOnline route accessed",
    target: "role",
    role: "admin",
    data: {
      method: req.method,
      path: req.originalUrl
    }
  });

  next();

});

/**
 * ============================================================
 * View Page
 * ============================================================
 */
router.get(
  "/view",
  (req, res, next) => {
    console.log("GET /user-online/view");
    next();
  },
  notifyRoute("User online page opened"),
  UserOnlineController.view.bind(UserOnlineController)
);

/**
 * ============================================================
 * List Online Users
 * ============================================================
 */
router.get(
  "/",
  (req, res, next) => {
    console.log("GET /user-online");
    next();
  },
  notifyRoute("User online list requested"),
  UserOnlineController.list.bind(UserOnlineController)
);

/**
 * ============================================================
 * Get User Online Status
 * ============================================================
 */
router.get(
  "/:user_id",
  (req, res, next) => {
    console.log("GET /user-online/:user_id");
    console.log("User ID:", req.params.user_id);
    next();
  },
  notifyRoute("User online status check"),
  UserOnlineController.getById.bind(UserOnlineController)
);

/**
 * ============================================================
 * Connect (Set Online)
 * ============================================================
 */
router.post(
  "/connect",
  (req, res, next) => {
    console.log("POST /user-online/connect");
    console.log("Payload:", req.body);
    next();
  },
  notifyRoute("User connect (online)","info"),
  UserOnlineController.connect.bind(UserOnlineController)
);

/**
 * ============================================================
 * Disconnect (Set Offline)
 * ============================================================
 */
router.post(
  "/disconnect",
  (req, res, next) => {
    console.log("POST /user-online/disconnect");
    console.log("Payload:", req.body);
    next();
  },
  notifyRoute("User disconnect (offline)","warning"),
  UserOnlineController.disconnect.bind(UserOnlineController)
);

export default router;