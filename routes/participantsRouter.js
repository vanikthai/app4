/**
 * ============================================================
 * Participants Router
 * ============================================================
 */

import express from "express";
import ParticipantsController from "../controllers/participantsController.js";

const router = express.Router();

/* ============================================================
   Request Logger
============================================================ */

router.use((req, res, next) => {

  console.log("=================================");
  console.log("👥 Participants Route Hit");
  console.log("Method :", req.method);
  console.log("Path   :", req.originalUrl);
  console.log("Params :", req.params);
  console.log("Body   :", req.body || {});
  console.log("=================================");

  next();

});

/* ============================================================
   View Page
============================================================ */

router.get(
  "/view",
  (req, res) => {

    res.render("participants", {
      title: "Participants"
    });

  }
);

/* ============================================================
   LIST
============================================================ */

router.get(
  "/",
  ParticipantsController.list.bind(ParticipantsController)
);

/* ============================================================
   FIND BY ID
============================================================ */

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
  ParticipantsController.findById.bind(ParticipantsController)
);

/* ============================================================
   SEARCH
============================================================ */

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
  ParticipantsController.findByName.bind(ParticipantsController)
);

/* ============================================================
   CREATE
============================================================ */

router.post(
  "/",
  ParticipantsController.addNew.bind(ParticipantsController)
);

/* ============================================================
   UPDATE
============================================================ */

router.put(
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
  ParticipantsController.update.bind(ParticipantsController)
);

/* ============================================================
   DELETE
============================================================ */

router.delete(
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
  ParticipantsController.delete.bind(ParticipantsController)
);

export default router;