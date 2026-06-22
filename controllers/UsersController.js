/**
 * /controllers/UsersController.js
 */

import dbClient from "../services/dbserver/client.js";
import { registerUser } from "../services/dbserver/register.js";

class UsersController {

  /**
   * GET /users/view
   */
  async view(req,res){

    try{

      const { data } = await dbClient.get("/api/app3/users");

      const users = data?.data || [];

      res.render("users",{
        title:"Users Management",
        users
      });

    }catch(err){

      console.error("🔴 API ERROR:",err.message);

      if(err.response){
        console.error("🔴 ERROR STATUS:",err.response.status);
      }

      res.render("users",{
        title:"Users Management",
        users:[]
      });

    }

  }
 
  /**
   * GET /users
   */
  async list(req,res){

    try{

      const { data } = await dbClient.get("/api/app3/users");

      res.json({
        success:true,
        data:data?.data || []
      });

    }catch(err){

      console.error("🔴 API ERROR:",err.message);

      res.status(500).json({
        success:false,
        message:"Unable to fetch users"
      });

    }

  }

  /**
   * GET /users/username/:username
   */
  async getByUsername(req,res){

    const { username } = req.params;

    try{

      const { data } = await dbClient.get(`/api/app3/users/username/${username}`);

      res.json({
        success:true,
        data:data?.data || null
      });

    }catch(err){

      console.error("🔴 GET USER ERROR:",err.message);

      res.status(404).json({
        success:false,
        message:"User not found"
      });

    }

  }

  /**
   * GET /users/id/:id
   */
  async getById(req,res){

    const { id } = req.params;

    try{

      const { data } = await dbClient.get(`/api/app3/users/id/${id}`);

      res.json({
        success:true,
        data:data?.data || null
      });

    }catch(err){

      console.error("🔴 GET USER ERROR:",err.message);

      res.status(404).json({
        success:false,
        message:"User not found"
      });

    }

  }

  /**
   * POST /users/login
   */
  async login(req,res){

    const { username,password } = req.body;

    console.log("=================================");
    console.log("🔐 LOGIN REQUEST RECEIVED");
    console.log("USERNAME:",username);
    console.log("SESSION BEFORE:",req.session);
    console.log("=================================");

    try{

      const { data } = await dbClient.post("/api/app3/users/login",{
        username,
        password
      });

      console.log("📡 DB SERVER RESPONSE:",data);

      const user = data?.data || null;

      if(!user){

        console.log("❌ LOGIN FAILED - USER NOT FOUND");

        return res.status(401).json({
          success:false,
          message:"Invalid username or password"
        });

      }

      console.log("✅ LOGIN SUCCESS:",user.username);

      /**
       * 🔐 CREATE PASSPORT SESSION
       */
      req.login(user,(err)=>{

        if(err){

          console.error("🔴 SESSION ERROR:",err);

          return res.status(500).json({
            success:false,
            message:"Session creation failed"
          });

        }

        console.log("✅ SESSION CREATED");
        console.log("SESSION AFTER:",req.session);

        console.log("=================================");
        console.log("🔐 LOGIN RESPONSE TO CLIENT");
        console.log("USER:",user);
        console.log("=================================");

        return res.json({
          success:true,
          data:user
        });

      });

    }catch(err){

      console.error("🔴 LOGIN ERROR:",err.message);

      if(err.response){
        console.error("🔴 DB SERVER STATUS:",err.response.status);
        console.error("🔴 DB SERVER DATA:",err.response.data);
      }

      res.status(401).json({
        success:false,
        message:"Invalid username or password"
      });

    }

  }

  /**
   * POST /users/register
   */
  async register(req,res){

    const { username,password } = req.body;

    try{

      const result = await registerUser(username,password);

      res.json(result);

    }catch(err){

      console.error("🔴 REGISTER ERROR:",err.message);

      res.status(400).json({
        success:false,
        message:err.message
      });

    }

  }

  /**
   * UPDATE USER ROLE
   * POST /users/role
   */
  async updateRole(req,res){

    const { username, role } = req.body;
    console.log("🔵 UPDATE ROLE:",username,role);
    try{

      await dbClient.post("/api/app3/users/update-role",{
        username,
        role
      });

      res.json({
        success:true,
        message:"Role updated"
      });

    }catch(err){

      console.error("🔴 UPDATE ROLE ERROR:",err.message);

      if(err.response){
        console.error("STATUS:",err.response.status);
      }

      res.status(500).json({
        success:false,
        message:"Unable to update role"
      });

    }

  }

  /**
   * DELETE /users/:username
   */
  async delete(req,res){

    const { username } = req.params;

    try{

      await dbClient.delete(`/api/app3/users/${username}`);

      res.json({
        success:true,
        message:"User deleted"
      });

    }catch(err){

      console.error("🔴 DELETE USER ERROR:",err.message);

      if(err.response){
        console.error("STATUS:",err.response.status);
      }

      res.status(500).json({
        success:false,
        message:"Unable to delete user"
      });

    }

  }

/**
 * POST /users/update-username
 */
async updateUsername(req,res){

  const { id, username } = req.body;

  console.log("🟡 UPDATE USERNAME REQUEST:", { id, username });

  try{

    const { data } = await dbClient.post("/api/app3/users/update-username",{
      id,
      username
    });

    console.log("📡 DB SERVER RESPONSE:", data);

    res.json({
      success:true,
      message:"Username updated",
      data:data?.data || null
    });

  }catch(err){

    console.error("🔴 UPDATE USERNAME ERROR:", err.message);

    if(err.response){
      console.error("🔴 DB SERVER STATUS:", err.response.status);
      console.error("🔴 DB SERVER DATA:", err.response.data);
    }

    res.status(500).json({
      success:false,
      message: err.response?.data?.message || "Unable to update username"
    });

  }

}

/**
 * POST /users/update-profile-picture
 */
async updateProfilePicture(req,res){

  try{

    const userId = req.user?.id;

    const imagePath = req.profileImagePath;

    console.log("🖼 USER ID:", userId);
    console.log("🖼 IMAGE PATH:", imagePath);

    if(!userId || !imagePath){
      return res.status(400).json({
        success:false,
        message:"Invalid upload data"
      });
    }

    await dbClient.post("/api/app3/users/update-profile-picture",{
      id:userId,
      profile_picture:imagePath
    });

    res.json({
      success:true,
      path:imagePath,
      message:"Profile picture updated"
    });

  }catch(err){

    console.error("🔴 UPDATE PROFILE ERROR:",err.message);

    if(err.response){
      console.error("🔴 DB SERVER:",err.response.data);
    }

    res.status(500).json({
      success:false,
      message:"Unable to update profile picture"
    });

  }

}
/**
 * POST /users/update-unit
 */
/**
 * POST /users/update-unit
 */
async updateUnit(req,res){

  const { id, id_unit } = req.body;

  if(!id){
    return res.status(400).json({
      success:false,
      message:"User ID required"
    });
  }

  try{

    await dbClient.post("/api/app3/users/update-unit",{
      id,
      id_unit: id_unit || null
    });

    res.json({
      success:true,
      message:"Unit updated"
    });

  }catch(err){

    console.error("🔴 UPDATE UNIT ERROR:", err.message);

    if(err.response){
      console.error("API STATUS:", err.response.status);
      console.error("API DATA:", err.response.data);
    }

    res.status(500).json({
      success:false,
      message:"Unable to update unit"
    });

  }

}


/**
 * POST /users/change-password
 */
async changePassword(req,res){

  const { id_user, newpassword } = req.body;

  console.log("🔐 CHANGE PASSWORD REQUEST:", { id_user });

  if(!id_user || !newpassword){
    return res.status(400).json({
      success:false,
      message:"id_user and newpassword required"
    });
  }

  try{

    const { data } = await dbClient.post("/api/app3/users/change-password",{
      id_user,
      newpassword
    });

    console.log("📡 DB SERVER RESPONSE:",data);

    res.json({
      success:true,
      message:"Password changed successfully",
      data:data?.data || null
    });

  }catch(err){

    console.error("🔴 CHANGE PASSWORD ERROR:",err.message);

    if(err.response){
      console.error("🔴 DB SERVER STATUS:",err.response.status);
      console.error("🔴 DB SERVER DATA:",err.response.data);
    }

    res.status(500).json({
      success:false,
      message:err.response?.data?.message || "Unable to change password"
    });

  }

}

}


export default new UsersController();