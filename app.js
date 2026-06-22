import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import expressLayouts from "express-ejs-layouts";
import dotenv from "dotenv";
//import helmet from "helmet";
import cors from "cors";

import indexRoute from "./routes/index.js";

import sessionConfig from "./config/session.js";
import passportManager from "./config/passport.js";
import avatarMiddleware from "./middlewares/avatar.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createApp() {
  const app = express();

  /* =========================
     SECURITY
  ========================= */

  app.use(cors({ origin: true, credentials: true }));

  /* =========================
     BODY PARSER
  ========================= */

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  /* =========================
     VIEW ENGINE
  ========================= */

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));

  app.use(expressLayouts);
  app.set("layout", "layout");

  app.use("/app4", express.static(path.join(__dirname, "public")));

  /* =========================
     SESSION
  ========================= */

  app.use(sessionConfig);

  /* =========================
     PASSPORT
  ========================= */

  app.use(passportManager.initialize());
  app.use(passportManager.session());

  /* =========================
     USER INJECT
  ========================= */

  app.use((req, res, next) => {
    res.locals.user = req.user || null;
    next();
  });

  /* =========================
     AVATAR MIDDLEWARE
  ========================= */

  app.use(avatarMiddleware);

  /* =========================
     ROUTES
  ========================= */

  app.use("/", indexRoute);

  /* =========================
     404 HANDLER
  ========================= */

  app.use((req, res) => {
    res.status(404).render("404", {
      title: "404 - Not Found",
    });

    res.status(403).render("403");
  });

  app.get("/403", (req, res) => {
    res.status(403).render("403", {
      title: "403 - Access Denied",
    });
  });

  return app;
}

export default createApp;
