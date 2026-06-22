/**
 * /services/dbserver/client.js
 * ============================================================
 * DB Server Axios Client
 * ============================================================
 * ใช้สำหรับเชื่อมต่อ DB Server API
 */

import axios from "axios";
import dotenv from "dotenv";
import https from "https";

dotenv.config();

/**
 * DB Server Base URL
 */
const DB_SERVER = "https://119.59.124.224:4100";

/**
 * HTTPS Agent (allow self-signed cert)
 */
const httpsAgent = new https.Agent({
  rejectUnauthorized: false
});

/**
 * Axios Client
 */
const dbClient = axios.create({

  baseURL: DB_SERVER,
  timeout: 10000,
  httpsAgent,

  headers: {
    "x-program-id": process.env.PROGRAM_CODE,
    "x-program-key": process.env.API_TOKEN,
    "Content-Type": "application/json"
  }

});

export default dbClient;