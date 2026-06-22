/**
 * ============================================================
 * Chairpersons Router
 * ============================================================
 */

import express from "express";
import ChairpersonsController from "../controllers/chairpersonsController.js";

const router = express.Router();

/* ============================================================
   Request Logger
============================================================ */

router.use((req, res, next) => {

  console.log("=================================");
  console.log("👤 Chairpersons Route Hit");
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

    res.render("chairpersons", {
      title: "Chairpersons"
    });

  }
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
  ChairpersonsController.update.bind(ChairpersonsController)
);

/* ============================================================
   LIST
============================================================ */

router.get(
  "/",
  ChairpersonsController.list.bind(ChairpersonsController)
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
  ChairpersonsController.findById.bind(ChairpersonsController)
);

/* ============================================================
   SEARCH
============================================================ */

router.get(
  "/search",
  (req, res, next) => {

    const { name } = req.query;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "name is required"
      });
    }

    next();
  },
  ChairpersonsController.findByName.bind(ChairpersonsController)
);

/* ============================================================
   CREATE
============================================================ */

router.post(
  "/",
  ChairpersonsController.addNew.bind(ChairpersonsController)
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
  ChairpersonsController.delete.bind(ChairpersonsController)
);

export default router;