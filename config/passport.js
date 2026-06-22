import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import dbClient from "../services/dbserver/client.js";
import { notify } from "../realtime/notifier.js";

class PassportManager {

  constructor(){
    this.setupStrategy();
  }

  setupStrategy(){

    passport.use(
      new LocalStrategy(
        {
          usernameField:"username",
          passwordField:"password",
          session:true
        },
        async (username,password,done)=>{

          try{

            if(!username || !password){
              return done(null,false,{
                message:"กรุณากรอกชื่อผู้ใช้และรหัสผ่าน"
              });
            }

            console.log("🔐 LOGIN ATTEMPT:",username);

            const { data } = await dbClient.post(
              "/api/app4/users/login",
              { username, password }
            );

            console.log("🔍 LOGIN API RESPONSE:",data);

            if(!data || data.success === false){

              notify({
                type:"warning",
                code:"AUTH_LOGIN_FAILED",
                message:"Login failed",
                data:{ username },
                target:"admin"
              });

              return done(null,false,{
                message:"ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"
              });
            }

            const user = data.data;

            if(!user){
              return done(null,false,{ message:"Login failed" });
            }

            if(user.role === "stop_service"){

              notify({
                type:"error",
                code:"AUTH_LOGIN_BLOCKED",
                message:"Blocked login",
                data:{ userId:user.id },
                target:"admin"
              });

              return done(null,false,{
                message:"บัญชีนี้ถูกระงับการใช้งาน"
              });
            }

            console.log("✅ LOGIN SUCCESS:",user.username);

            // ✅ เก็บเฉพาะข้อมูลจำเป็น
            return done(null,{
              id: user.id,
              username: user.username,
              role: user.role
            });

          }catch(err){

            console.error("🔴 AUTH ERROR:",err.message);

            if(err.response?.status === 403){
              return done(null,false,{ status:403 });
            }

            return done(null,false,{
              message:"Login failed"
            });
          }
        }
      )
    );

    /* =========================
       SERIALIZE
    ========================= */
    passport.serializeUser((user,done)=>{
      done(null,user.id);
    });

    /* =========================
       DESERIALIZE (FIXED)
    ========================= */
    passport.deserializeUser(async (id,done)=>{

      try{

        console.log("🔄 DESERIALIZE USER ID:",id);

        if(!id){
          return done(null,false);
        }

        // ✅ ใช้ endpoint รายคน (สำคัญมาก)
        const { data } = await dbClient.get(`/api/app3/users/${id}`);

        const user = data?.data;

        if(!user){
          console.warn("⚠️ USER NOT FOUND");
          return done(null,false);
        }

        console.log("✅ DESERIALIZE SUCCESS:",user.username);

        return done(null,user);

      }catch(err){

        console.error("🔴 DESERIALIZE ERROR:",err.message);

        // ✅ ถ้า 403 = session หมดอายุ / ไม่มีสิทธิ์
        if(err.response?.status === 403){
          console.warn("⛔ SESSION INVALID → LOGOUT");
          return done(null,false);
        }

        return done(err,null);
      }

    });

  }

  initialize(){
    return passport.initialize();
  }

  session(){
    return passport.session();
  }

}

const passportManager = new PassportManager();

export default passportManager;