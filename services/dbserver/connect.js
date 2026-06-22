import dbClient from "./client.js";

/**
 * ============================================================
 * Connect DB Server API
 * ============================================================
 */

export async function connectDBServer() {

  try {

    const response = await dbClient.post(
      "/api/db/connect",
      {}
    );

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