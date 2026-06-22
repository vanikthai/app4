import express from "express";
import DailyScheduleController from "../controllers/dailyScheduleController.js";
import { notify } from "../realtime/notifier.js";
import { notifySmart } from "../realtime/notifier.js";
const router = express.Router();


/**
 * ============================================================
 * Debug Logger
 * ============================================================
 */
router.use((req, res, next) => {

  if (process.env.NODE_ENV !== "production") {

    console.log("=================================");
    console.log("📅 DailySchedule Route Hit");
    console.log("Method :", req.method);
    console.log("Path   :", req.originalUrl);
    console.log("Query  :", req.query);
    console.log("Params :", req.params);
    console.log("=================================");

    // 🔥 notify เฉพาะ dev + user คนนี้
    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "info",
        code: "ROUTE_ACCESS",
        message: `DailySchedule: ${req.method} ${req.originalUrl}`,
        data: {
          method: req.method,
          path: req.originalUrl
        }
      });
    }

  }

  next();

});


/**
 * ============================================================
 * View Page
 * ============================================================
 */
router.get("/setup", (req, res) => {

  const id_unit =
    req.query.id_unit ||
    req.user?.id_unit ||
    null;

  res.render("DailySchedule", {
    title: "dailySchedule",
    user: req.user,
    id_unit
  });

});


/**
 * ============================================================
 * LIST
 * ============================================================
 */
router.get("/", (req, res, next) => {

  console.log("📥 LIST route called");
  console.log("Query:", req.query);

  next();

}, DailyScheduleController.list);


/**
 * ============================================================
 * SEARCH
 * ============================================================
 */
router.get(
  "/search/:name",
  (req, res, next) => {

    if (!req.params.name) {
      return res.status(400).json({
        success: false,
        message: "name is required"
      });
    }

    next();

  },
  DailyScheduleController.findByName
);


/**
 * ============================================================
 * FIND BY ID
 * ============================================================
 */
router.get(
  "/:id",
  (req, res, next) => {

    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required"
      });
    }

    next();

  },
  DailyScheduleController.findById
);


/**
 * ============================================================
 * CREATE
 * ============================================================
 */

router.post(
  "/",
  async (req, res, next) => {

    try {

      await DailyScheduleController.addNew(req, res);

      const userId = req.user?.id;

      if (userId) {
        notifySmart({
          userId,
          type: "success",
          code: "SCHEDULE_CREATED",
          message: "Daily schedule created",
          data: req.body
        });
      } else {
        console.warn("⚠️ Skip notify: missing userId");
      }

    } catch (err) {
      next(err);
    }

  }
);

/**
 * ============================================================
 * UPDATE
 * ============================================================
 */
router.put(
  "/:id",
  async (req, res, next) => {

    try {

      await DailyScheduleController.update(req, res);

      // notify({
      //   type: "warning",
      //   code: "SCHEDULE_UPDATED",
      //   message: "Daily schedule updated",
      //   event: "schedule:update",
      //   target: "role",
      //   role: "admin",
      //   data: {
      //     id: req.params.id,
      //     payload: req.body
      //   }
      // });

    } catch (err) {
      next(err);
    }

  }
);


/**
 * ============================================================
 * DELETE
 * ============================================================
 */

router.delete(
  "/:id",
  async (req, res, next) => {

    try {

      await DailyScheduleController.delete(req, res);

      const userId = req.user?.id;

      if (userId) {
        notifySmart({
          userId,
          type: "success", // 🔥 แนะนำเปลี่ยนจาก error → success
          code: "SCHEDULE_DELETED",
          message: "Daily schedule deleted",
          data: { id: req.params.id }
        });
      } else {
        console.warn("⚠️ Skip notify: missing userId");
      }

    } catch (err) {
      next(err);
    }

  }
);

export default router;