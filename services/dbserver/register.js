/**
 * ============================================================
 * FILE: /services/dbserver/register.js
 * DESCRIPTION:
 *   Service สำหรับเรียก DB Server API เพื่อสร้าง user
 * ============================================================
 */

import dbClient from "./client.js";


/**
 * ============================================================
 * FUNCTION: registerUser
 * ============================================================
 */

export async function registerUser(username, password) {

  if (!username || !password) {
    throw new Error("Username and password required");
  }

  try {

    const response = await dbClient.post(
      "/api/app3/users/create",
      {
        username,
        password
      }
    );

    const data = response.data;

    if (!data || typeof data !== "object") {
      throw new Error("Invalid response from DB server");
    }

    if (!data.success) {
      throw new Error(data.message || "Register failed");
    }

    console.log("✅ User Registered:", username);

    return data;

  } catch (error) {

    /**
     * DB Server Response Error
     */
    if (error.response) {

      console.error(
        "❌ Register Error:",
        error.response.data
      );

      throw new Error(
        error.response.data?.message || "DB server error"
      );

    }

    /**
     * Timeout
     */
    if (error.code === "ECONNABORTED") {

      console.error("❌ DB Server Timeout");

      throw new Error("DB server timeout");

    }

    /**
     * Connection Error
     */
    console.error(
      "❌ Connection Error:",
      error.message
    );

    throw new Error("Cannot connect to DB server");

  }

}