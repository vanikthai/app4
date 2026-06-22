import express from "express";
import UsersController from "../controllers/UsersController.js";
import { notifySmart } from "../realtime/notifier.js";
import { uploadProfilePicture } from "../middlewares/uploadProfilePicture.js";

const router = express.Router();

/* ============================================================
   🔔 SAFE NOTIFY (กลาง)
============================================================ */
function notifyAdmin(req, message, type = "info") {

  const userId = req.user?.id;

  if (!userId) return;

  notifySmart({
    userId, // 🔥 ใส่ตรงนี้
    type,
    code: "ROUTE_EVENT",
    message,
    data: {
      method: req.method,
      path: req.originalUrl
    }
  });
}

/* ============================================================
   🔔 ROUTE NOTIFY
============================================================ */
function notifyRoute(message, type = "info") {
  return (req, res, next) => {

    console.log("🔔 notifyRoute:", message);

    notifyAdmin(req, message, type);

    next();
  };
}

/* ============================================================
   🔍 DEBUG MIDDLEWARE
============================================================ */
router.use((req, res, next) => {

  console.log("=================================");
  console.log("👤 Users Route Hit");
  console.log("Method :", req.method);
  console.log("Path   :", req.originalUrl);
  console.log("User   :", req.user);
  console.log("=================================");

  notifyAdmin(req, "Users route accessed");

  next();

});

/* ============================================================
   ROUTES (❌ เอา bind ออก)
============================================================ */

router.get(
  "/view",
  notifyRoute("Users page opened"),
  UsersController.view
);

router.get(
  "/",
  notifyRoute("Users list requested"),
  UsersController.list
);

router.post(
  "/role",
  notifyRoute("User role update requested", "warning"),
  UsersController.updateRole
);

router.get(
  "/username/:username",
  notifyRoute("User lookup by username"),
  UsersController.getByUsername
);

router.get(
  "/id/:id",
  notifyRoute("User lookup by ID"),
  UsersController.getById
);

router.post(
  "/login",
  notifyRoute("User login attempt", "warning"),
  UsersController.login
);

router.delete(
  "/:username",
  notifyRoute("User delete requested", "error"),
  UsersController.delete
);

router.post(
  "/update-username",
  notifyRoute("User username update requested", "warning"),
  UsersController.updateUsername
);

router.post(
  "/update-profile-picture",
  uploadProfilePicture,
  notifyRoute("User profile picture update requested"),
  UsersController.updateProfilePicture
);

router.post(
  "/update-unit",
  notifyRoute("User unit update requested", "warning"),
  UsersController.updateUnit
);

router.post(
  "/change-password",
  notifyRoute("User password change requested", "warning"),
  UsersController.changePassword
);

export default router;