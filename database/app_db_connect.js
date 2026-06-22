import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

/**
 * ============================================================
 * MySQL Connection Pool
 * ============================================================
 */

const pool = mysql.createPool({

  host: process.env.PROGRAM_DB_HOST,
  user: process.env.PROGRAM_CODE,
  password: process.env.SECRET_KEY,
  database: process.env.PROGRAM_DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  charset: "utf8mb4",
  connectTimeout: 10000,
  namedPlaceholders: true,
  timezone: "+07:00"

});


/**
 * ============================================================
 * FUNCTION: appDbConnect
 * ============================================================
 */

export async function appDbConnect() {

  try {

    const conn = await pool.getConnection();
    return conn;

  } catch (error) {

    console.error(
      "❌ DB Connection Error:",
      error.message
    );

    throw error;

  }

}


/**
 * EXPORT
 */

export default pool;