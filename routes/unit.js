/**
 * ============================================================
 * Unit Router
 * ============================================================
 */

import express from "express";
import UnitController from "../controllers/unitController.js";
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
 * Middleware Debug Logger + Notify
 * ============================================================
 */
router.use((req, res, next) => {

  console.log("=================================");
  console.log("🏢 Unit Route Hit");
  console.log("Method :", req.method);
  console.log("Path   :", req.originalUrl);
  console.log("Params :", req.params);
  console.log("Body   :", req.body || {});
  console.log("Session:", req.session);
  console.log("User   :", req.user);
  console.log("=================================");

  notify({
    type: "info",
    code: "ROUTE_ACCESS",
    message: "Unit route accessed",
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
 * View Unit Page
 * ============================================================
 */
router.get(
  "/view",
  (req,res,next)=>{
    console.log("GET /unit/view");
    next();
  },
  notifyRoute("Unit page opened"),
  UnitController.view.bind(UnitController)
);

/**
 * ============================================================
 * List Units
 * ============================================================
 */
router.get(
  "/",
  (req,res,next)=>{
    console.log("GET /unit");
    next();
  },
  notifyRoute("Unit list requested"),
  UnitController.list.bind(UnitController)
);

/**
 * ============================================================
 * Get Unit by ID
 * ============================================================
 */
router.get(
  "/:id",
  (req,res,next)=>{
    console.log("GET /unit/:id");
    console.log("Unit ID:",req.params.id);
    next();
  },
  notifyRoute("Unit lookup by ID"),
  UnitController.getById.bind(UnitController)
);

/**
 * ============================================================
 * Create Unit
 * ============================================================
 */
router.post(
  "/",
  (req,res,next)=>{
    console.log("POST /unit");
    console.log("Payload:",req.body);
    next();
  },
  notifyRoute("Unit create requested","success"),
  UnitController.create.bind(UnitController)
);

/**
 * ============================================================
 * Update Unit Name
 * ============================================================
 */
router.post(
  "/update",
  (req,res,next)=>{
    console.log("POST /unit/update");
    console.log("Payload:",req.body);
    next();
  },
  notifyRoute("Unit update requested","warning"),
  UnitController.update.bind(UnitController)
);

/**
 * ============================================================
 * Update Meeting Status
 * ============================================================
 */
router.post(
  "/update-meeting",
  (req,res,next)=>{
    console.log("POST /unit/update-meeting");
    console.log("Payload:",req.body);
    next();
  },
  notifyRoute("Unit meeting status update requested","warning"),
  UnitController.updateMeeting.bind(UnitController)
);

/**
 * ============================================================
 * Delete Unit
 * ============================================================
 */
router.delete(
  "/:id",
  (req,res,next)=>{
    console.log("DELETE /unit/:id");
    console.log("Delete Unit ID:",req.params.id);
    next();
  },
  notifyRoute("Unit delete requested","error"),
  UnitController.delete.bind(UnitController)
);

export default router;