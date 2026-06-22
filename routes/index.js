import express from "express";

import dbServerRoute from "./db_server_connex.js";
import registerRoute from "./register.js";
import usersRoute from "./users.js";
import unitsRoute from "./unit.js";
import chairpersonsRouter from "./chairpersonsRouter.js";
import dailyScheduleRouter from "./dailyScheduleRouter.js";
import participantsRouter from "./participantsRouter.js";

import userOnlineRoute from "./user_online.js";

import dbClient from "../services/dbserver/client.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * ============================================================
 * HOME PAGE
 * ============================================================
 */
router.get(
  "/",
  requireRole(["admin", "user", "read_only"]),
  (req, res) => {
    return res.render("main", {
      title: "App4 Dashboard",
      user: req.user
    });
  }
);

/**
 * ============================================================
 * LOGIN PAGE
 * ============================================================
 */
router.get("/login", (req, res) => {
  return res.render("login", {
    title: "Login"
  });
});

/**
 * ============================================================
 * USERS PAGE (ADMIN ONLY)
 * ============================================================
 */
router.get(
  "/users-page",
  requireRole(["admin"]),
  async (req, res) => {

    try {

      const { data } = await dbClient.get("/api/app3/users");

      const users = data?.data || [];

      console.log("Users loaded:", users.length);

      return res.render("users", {
        title: "Users Management",
        users
      });

    } catch (err) {

      console.error("API ERROR:", err.message);

      return res.render("users", {
        title: "Users Management",
        users: []
      });

    }

  }
);
/**
 * ============================================================
 * MODULE ROUTES
 * ============================================================
 */
router.use("/db", requireRole(["admin"]), dbServerRoute);
router.use("/register", registerRoute);
router.use("/users", requireRole(["admin","user","read_only"]), usersRoute);
router.use("/units", requireRole(["admin","user"]), unitsRoute);
router.use("/user-online", requireRole(["admin","user"]), userOnlineRoute);
router.use("/chairpersons", requireRole(["admin","user"]), chairpersonsRouter);
router.use("/participants", requireRole(["admin","user"]), participantsRouter);
router.use("/daily-schedule", requireRole(["admin","user"]), dailyScheduleRouter);

/**
 * ============================================================
 * PROFILE PAGE
 * ============================================================
 */
router.get(
  "/profile",
  requireRole(["admin","user","read_only"]),
  async (req,res)=>{

    console.log("=================================");
    console.log("PROFILE PAGE LOAD");
    console.log("User ID :", req.user?.id);
    console.log("Username:", req.user?.username);
    console.log("Unit ID :", req.user?.id_unit);
    console.log("=================================");

    try{

      // 🔧 FIX: เปลี่ยน endpoint ให้ตรงกับ router
      const { data } = await dbClient.get(`/users/id/${req.user.id}`);

      const user = data?.data || req.user;

      return res.render("profile",{
        title:"Profile",
        user
      });

    }catch(err){

      console.error("PROFILE LOAD ERROR:",err.message);

      if (!res.headersSent) {
        return res.render("profile",{
          title:"Profile",
          user:req.user
        });
      }

    }

  }
);

/**
 * ============================================================
 * PROFILE PICTURE
 * ============================================================
 */
router.get(
  "/profile-picture",
  requireRole(["admin","user","read_only"]),
  (req,res)=>{
    return res.render("profile_picture",{
      title:"Profile Picture",
      user:req.user
    });
  }
);

/**
 * EDIT SCHEDULE
 */
router.get(
  "/daily-schedule/edit/:daily_id",
  requireRole(["admin","user"]),
  (req,res)=>{

    const daily_id = req.params.daily_id;

    console.log("✏️ Edit Schedule:", daily_id);

    return res.render("DailySchedule",{
      title:"Edit Daily Schedule",
      user:req.user,
      daily_id,
      id_unit:req.user?.id_unit || null
    });

  }
);

/**
 * CREATE SCHEDULE
 */
router.get(
  "/daily-schedule",
  requireRole(["admin","user"]),
  (req,res)=>{

    return res.render("DailySchedule",{
      title:"Daily Schedule",
      user:req.user,
      daily_id:null
    });

  }
);

/**
 * ======================================
 * FIND SCHEDULE BY ID
 * ======================================
 */
router.get("/schedule/:daily_id", async (req,res)=>{

  try{

    const daily_id = req.params.daily_id;

    console.log("🔍 API FIND SCHEDULE:",daily_id);

    const { data } = await dbClient.get(
      `/api/app4/schedule/${daily_id}`
    );

    return res.json({
      success:true,
      data:data?.data || null
    });

  }catch(err){

    console.error("❌ find schedule error:",err.message);

    return res.status(404).json({
      success:false,
      message:"Schedule not found"
    });

  }

});

/**
 * VIEWER
 */
router.get(
  "/daily-schedule-viewer",
  requireRole(["admin","user"]),
  (req,res)=>{

    return res.render("dailyScheduleViewer",{
      title:"Daily Schedule",
      user:req.user
    });

  }
);

/**
 * VIEWER responsible
 */

router.get(
  "/daily-responsible-viewer",
  requireRole(["admin","user","read_only"]),
  (req,res,next)=>{

    try{

      console.log("📊 Responsible Daily Viewer");

      res.render("responsible_daily_report",{
        title:"Responsible Daily Report",
        user:req.user
      });

    }catch(err){

      console.error("Render error:",err);
      next(err);

    }

  }
);

/**
 * ============================================================
 * ONLINE USERS
 * ============================================================
 */
router.get(
  "/online",
  requireRole(["admin","user","read_only"]),
  (req, res) => {

    try {

      return res.render("user_online", {
        title: "Online Users",
        user: req.user
      });

    } catch (err) {

      console.error("RENDER ERROR:", err);

      if (!res.headersSent) {
        return res.render("error", {
          title: "Error"
        });
      }

    }

  }
);

/**
 * ============================================================
 * LOGOUT
 * ============================================================
 */
router.get("/logout", (req, res, next) => {

  if (!req.user) {
    return res.redirect("/app4/login");
  }

  req.logout(function (err) {

    if (err) {
      return next(err);
    }

    if (req.session) {

      req.session.destroy((err) => {

        if (err) {
          console.error("Session destroy error:", err);
        }

        res.clearCookie("jsAPP4.sid");

        return res.redirect("/app4/login");

      });

    } else {

      res.clearCookie("jsAPP4.sid");

      // 🔧 FIX: เปลี่ยนจาก /app3/login → /app4/login
      return res.redirect("/app4/login");

    }

  });

});

export default router;