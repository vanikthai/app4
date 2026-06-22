/**
 * FILE: /services/dbserver_client.js
 * DESCRIPTION: Client สำหรับติดต่อ DB Server API
 */

import axios from "axios";
import dotenv from "dotenv";
import https from "https";

dotenv.config();

const DB_SERVER = "https://119.59.124.224/admin";

/**
 * Allow self-signed certificate
 */
const httpsAgent = new https.Agent({
  rejectUnauthorized: false
});

const dbClient = axios.create({

  baseURL: DB_SERVER,
  timeout: 5000,
  httpsAgent,

  headers: {
    "x-program-id": process.env.PROGRAM_CODE,
    "x-program-key": process.env.API_TOKEN
  }

});

/**
 * ------------------------------------------------
 * Connect DB Server
 * ------------------------------------------------
 */
export async function connectDBServer() {

  try {

    const response = await dbClient.post("/db/connect", {});

    console.log("✅ DB Server Connected");

    return response.data;

  } catch (error) {

    if (error.response) {

      console.error(
        "❌ DB Server Error:",
        error.response.data
      );

    } else {

      console.error(
        "❌ Connection Error:",
        error.message
      );

    }

    throw error;

  }

}

/**
 * ------------------------------------------------
 * Register User via DB Server
 * ------------------------------------------------
 */
export async function registerUser(username, password) {

  try {

    const response = await dbClient.post(
      "/app3/register",
      {
        username,
        password
      }
    );

    console.log("✅ User Registered:", username);

    return response.data;

  } catch (error) {

    if (error.response) {

      console.error(
        "❌ Register Error:",
        error.response.data
      );

    } else {

      console.error(
        "❌ Connection Error:",
        error.message
      );

    }

    throw error;

  }

}