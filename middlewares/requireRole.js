import { notify } from "../realtime/notifier.js";

export default function requireRole(allowedRoles = []) {

  return (req, res, next) => {

    const publicPaths = [
      "/users/login",
      "/users/register",
      "/login",
      "/register"
    ];

    if (publicPaths.some(path => req.originalUrl.startsWith(path))) {
      return next();
    }

    if (typeof req.isAuthenticated !== "function" || !req.isAuthenticated()) {

      console.log("⛔ AUTH REQUIRED:", req.originalUrl);

      notify({
        type: "warning",
        code: "AUTH_REQUIRED",
        message: "กรุณาเข้าสู่ระบบก่อนใช้งาน",
        target: "socket",
        socketId: req.session?.socketId || null
      });

      return res.redirect("/app4/login");
    }

    const role = req.user?.role;

    if (role === "stop_service") {

      console.log("⛔ ACCOUNT BLOCKED:", req.user?.username);

      notify({
        type: "error",
        code: "SERVICE_DISABLED",
        message: "บัญชีของคุณถูกระงับการใช้งาน",
        target: "user",
        userId: req.user?.id,
        data: { userId: req.user?.id }
      });

      return res.redirect("/app4/login");
    }

    if (allowedRoles.length === 0) {
      return next();
    }

    if (!allowedRoles.includes(role)) {

      console.log("⛔ ACCESS DENIED:", role, "required:", allowedRoles);

      notify({
        type: "error",
        code: "ACCESS_DENIED",
        message: "คุณไม่มีสิทธิ์เข้าถึงส่วนนี้",
        target: "user",
        userId: req.user?.id,
        data: { required: allowedRoles, role }
      });

      return res.redirect("/app4/login");
    }

    console.log("✅ ACCESS GRANTED:", req.user?.username, "role:", role);

    return next(); // 🔥 ต้องมี return
  };

}