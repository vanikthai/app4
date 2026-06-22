/**
 * /controllers/userOnlineController.js
 */

import dbClient from "../services/dbserver/client.js";

class UserOnlineController {

  /**
   * GET /user-online/view
   */
  async view(req, res) {

    try {

      const { data } = await dbClient.get("/api/app3/user-online");

      const users = data?.data || [];

      res.render("user_online", {
        title: "User Online",
        users
      });

    } catch (err) {

      console.error("🔴 API ERROR:", err.message);

      if (err.response) {
        console.error("🔴 ERROR STATUS:", err.response.status);
      }

      res.render("user_online", {
        title: "User Online",
        users: []
      });

    }

  }

  /**
   * GET /user-online
   */
  async list(req, res) {

    try {

      const { data } = await dbClient.get("/api/app3/user-online");

      res.json({
        success: true,
        data: data?.data || []
      });

    } catch (err) {

      console.error("🔴 API ERROR:", err.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch online users"
      });

    }

  }

  /**
   * GET /user-online/:user_id
   */
  async getById(req, res) {

    const { user_id } = req.params;

    try {

      const { data } = await dbClient.get(`/api/app3/user-online/${user_id}`);

      res.json({
        success: true,
        data: data?.data || null
      });

    } catch (err) {

      console.error("🔴 GET USER ONLINE ERROR:", err.message);

      res.status(404).json({
        success: false,
        message: "User not found"
      });

    }

  }

  /**
   * POST /user-online/connect
   */
  async connect(req, res) {

    const user = req.body;

    if (!user?.user_id) {
      return res.status(400).json({
        success: false,
        message: "user_id is required"
      });
    }

    try {

      await dbClient.post("/api/app3/user-online/connect", user);

      res.json({
        success: true,
        message: "User set to online"
      });

    } catch (err) {

      console.error("🔴 CONNECT ERROR:", err.message);

      if (err.response) {
        console.error("STATUS:", err.response.status);
      }

      res.status(500).json({
        success: false,
        message: "Unable to set user online"
      });

    }

  }

  /**
   * POST /user-online/disconnect
   */
  async disconnect(req, res) {

    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: "user_id is required"
      });
    }

    try {

      await dbClient.post("/api/app3/user-online/disconnect", {
        user_id
      });

      res.json({
        success: true,
        message: "User set to offline"
      });

    } catch (err) {

      console.error("🔴 DISCONNECT ERROR:", err.message);

      if (err.response) {
        console.error("STATUS:", err.response.status);
      }

      res.status(500).json({
        success: false,
        message: "Unable to set user offline"
      });

    }

  }

}

export default new UserOnlineController();