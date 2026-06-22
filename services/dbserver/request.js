import dbClient from "./client.js";

export async function request(method,url,data=null){

  try{

    const res = await dbClient({
      method,
      url,
      data
    });

    return res.data;

  }catch(error){

    if(error.response){

      console.error(
        "DB SERVER ERROR:",
        error.response.data
      );

      throw new Error(
        error.response.data?.message ||
        "DB server error"
      );

    }

    if(error.code==="ECONNABORTED"){
      throw new Error("DB server timeout");
    }

    throw new Error("Cannot connect to DB server");

  }

}