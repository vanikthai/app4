/**
 * /controllers/unitController.js
 */

import dbClient from "../services/dbserver/client.js";
import { notifySmart } from "../realtime/notifier.js";

class UnitController {

  /**
   * GET /unit/view
   */
  async view(req,res){

    try{

      const { data } = await dbClient.get("/api/app3/unit");

      const units = data?.data || [];

      res.render("unit",{
        title:"Unit Management",
        units
      });

    }catch(err){

      console.error("🔴 API ERROR:",err.message);

      if(err.response){
        console.error("🔴 ERROR STATUS:",err.response.status);
      }

      res.render("unit",{
        title:"Unit Management",
        units:[]
      });

    }

  }

  /**
   * GET /unit
   */
  
  async list(req,res){

    try{

      const { data } = await dbClient.get("/api/app3/unit");

      res.json({
        success:true,
        data:data?.data || []
      });

    }catch(err){

      console.error("🔴 API ERROR:",err.message);

      res.status(500).json({
        success:false,
        message:"Unable to fetch units"
      });

    }

  }

  /**
   * GET /unit/:id
   */
  async getById(req,res){

    const { id } = req.params;

    try{

      const { data } = await dbClient.get(`/api/app3/unit/${id}`);

      res.json({
        success:true,
        data:data?.data || null
      });

    }catch(err){

      console.error("🔴 GET UNIT ERROR:",err.message);

      res.status(404).json({
        success:false,
        message:"Unit not found"
      });

    }

  }
/**
 * POST /unit
 */
async create(req, res) {

  const { unit } = req.body;

  try {

    const { data } = await dbClient.post("/api/app3/unit", {
      unit
    });

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "UNIT_CREATE",
        message: `สร้างหน่วยงานสำเร็จ: ${unit}`,
        data: data?.data || null
      });
    }

    return res.json({
      success: true,
      message: "Unit created",
      data: data?.data || null
    });

  } catch (err) {

    console.error("🔴 CREATE UNIT ERROR:", err.message);

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "UNIT_CREATE_FAIL",
        message: "Unable to create unit",
        data: { unit }
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create unit"
    });

  }

}


/**
 * POST /unit/update
 */
async update(req, res) {

  const { id_unit, unit } = req.body;

  try {

    await dbClient.post("/api/app3/unit/update", {
      id_unit,
      unit
    });

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "UNIT_UPDATE",
        message: `อัปเดตหน่วยงานสำเร็จ (ID: ${id_unit})`,
        data: { id_unit, unit }
      });
    }

    return res.json({
      success: true,
      message: "Unit updated"
    });

  } catch (err) {

    console.error("🔴 UPDATE UNIT ERROR:", err.message);

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "UNIT_UPDATE_FAIL",
        message: "Unable to update unit",
        data: { id_unit }
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update unit"
    });

  }

}


/**
 * POST /unit/update-meeting
 */
async updateMeeting(req, res) {

  const { id_unit, in_meeting } = req.body;

  try {

    await dbClient.post("/api/app3/unit/update-meeting", {
      id_unit,
      in_meeting
    });

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "UNIT_MEETING_UPDATE",
        message: `อัปเดตสถานะประชุม (ID: ${id_unit})`,
        data: { id_unit, in_meeting }
      });
    }

    return res.json({
      success: true,
      message: "Meeting status updated"
    });

  } catch (err) {

    console.error("🔴 UPDATE MEETING ERROR:", err.message);

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "UNIT_MEETING_UPDATE_FAIL",
        message: "Unable to update meeting status",
        data: { id_unit }
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update meeting status"
    });

  }

}


/**
 * DELETE /unit/:id
 */
async delete(req, res) {

  const { id } = req.params;

  try {

    await dbClient.delete(`/api/app3/unit/${id}`);

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "success",
        code: "UNIT_DELETE",
        message: `ลบหน่วยงานสำเร็จ (ID: ${id})`,
        data: { id }
      });
    }

    return res.json({
      success: true,
      message: "Unit deleted"
    });

  } catch (err) {

    console.error("🔴 DELETE UNIT ERROR:", err.message);

    const userId = req.user?.id;

    if (userId) {
      notifySmart({
        userId,
        type: "error",
        code: "UNIT_DELETE_FAIL",
        message: "Unable to delete unit",
        data: { id }
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to delete unit"
    });

  }

}
}

export default new UnitController();