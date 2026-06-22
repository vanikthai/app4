import dbClient from "../services/dbserver/client.js";

/* =====================================
   REGISTER CHAIRPERSONS SOCKET EVENTS
===================================== */

export default function registerChairpersonsSocket(io, socket) {

/* =====================================
   CHAIRPERSONS LIST
===================================== */

socket.on("chairpersons:list", async () => {

  console.log("📥 socket chairpersons:list");

  try {

    const { data } = await dbClient.get("/api/app4/chairpersons");

    socket.emit("chairpersons:list", data?.data || []);

  } catch (err) {

    console.error("❌ chairpersons:list error:", err.message);

    socket.emit("chairpersons:list", []);

  }

});


/* =====================================
   CHAIRPERSONS CREATE
===================================== */

socket.on("chairpersons:create", async (payload, callback) => {

  console.log("📥 socket chairpersons:create", payload);

  try {

    const { data } = await dbClient.post(
      "/api/app4/chairpersons",
      payload
    );

    const chairpersons = data?.data || payload;

    io.emit("chairpersons:create", chairpersons);

    callback?.({
      success: true,
      data: chairpersons
    });

  } catch (err) {

    console.error("❌ chairpersons create error:", err.message);

    callback?.({
      success: false,
      message: "Create chairpersons failed"
    });

  }

});


/* =====================================
   CHAIRPERSONS UPDATE
===================================== */

socket.on("chairpersons:update", async ({ id, payload }, callback) => {

  if (!id) {

    callback?.({
      success: false,
      message: "id is required"
    });

    return;
  }

  console.log("✏️ socket chairpersons:update", id);

  try {

    const { data } = await dbClient.put(
      `/api/app4/chairpersons/${id}`,
      payload
    );

    const chairpersons = data?.data || payload;

    io.emit("chairpersons:update", chairpersons);

    callback?.({
      success: true,
      data: chairpersons
    });

  } catch (err) {

    console.error("❌ chairpersons update error:", err.message);

    callback?.({
      success: false,
      message: "Update chairpersons failed"
    });

  }

});


/* =====================================
   CHAIRPERSONS DELETE
===================================== */

socket.on("chairpersons:delete", async ({ id }) => {

  if (!id) return;

  console.log("🗑 socket chairpersons:delete", id);

  try {

    await dbClient.delete(`/api/app4/chairpersons/${id}`);

    io.emit("chairpersons:delete", { id });

  } catch (err) {

    console.error("❌ chairpersons delete error:", err.message);

  }

});

}