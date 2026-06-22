import dbClient from "../services/dbserver/client.js";

/* =====================================
   REGISTER PARTICIPANTS SOCKET EVENTS
===================================== */

export default function registerParticipantsSocket(io, socket) {

/* =====================================
   PARTICIPANTS LIST
===================================== */

socket.on("participants:list", async () => {

  console.log("📥 socket participants:list");

  try {

    const { data } = await dbClient.get("/api/app4/participants");

    socket.emit("participants:list", data?.data || []);

  } catch (err) {

    console.error("❌ participants:list error:", err.message);

    socket.emit("participants:list", []);

  }

});


/* =====================================
   PARTICIPANTS FIND BY ID
===================================== */

socket.on("participants:find", async ({ id }, callback) => {

  if (!id) {

    callback?.({
      success: false,
      message: "id is required"
    });

    return;
  }

  console.log("🔍 socket participants:find", id);

  try {

    const { data } = await dbClient.get(
      `/api/app4/participants/${id}`
    );

    callback?.({
      success: true,
      data: data?.data || null
    });

  } catch (err) {

    console.error("❌ participants find error:", err.message);

    callback?.({
      success: false,
      message: "Participant not found"
    });

  }

});


/* =====================================
   PARTICIPANTS SEARCH
===================================== */

socket.on("participants:search", async ({ name }, callback) => {

  if (!name) {

    callback?.({
      success: false,
      message: "name is required"
    });

    return;
  }

  console.log("🔎 socket participants:search", name);

  try {

    const { data } = await dbClient.get(
      `/api/app4/participants/search/${encodeURIComponent(name)}`
    );

    callback?.({
      success: true,
      data: data?.data || []
    });

  } catch (err) {

    console.error("❌ participants search error:", err.message);

    callback?.({
      success: false,
      message: "Search participants failed"
    });

  }

});


/* =====================================
   PARTICIPANTS CREATE
===================================== */

socket.on("participants:create", async (payload, callback) => {

  console.log("📥 socket participants:create", payload);

  try {

    const { data } = await dbClient.post(
      "/api/app4/participants",
      payload
    );

    const participants = data?.data || payload;

    io.emit("participants:create", participants);

    callback?.({
      success: true,
      data: participants
    });

  } catch (err) {

    console.error("❌ participants create error:", err.message);

    callback?.({
      success: false,
      message: "Create participants failed"
    });

  }

});


/* =====================================
   PARTICIPANTS UPDATE
===================================== */

socket.on("participants:update", async ({ id, payload }, callback) => {

  if (!id) {

    callback?.({
      success: false,
      message: "id is required"
    });

    return;
  }

  console.log("✏️ socket participants:update", id);

  try {

    const { data } = await dbClient.put(
      `/api/app4/participants/${id}`,
      payload
    );

    const participants = data?.data || payload;

    io.emit("participants:update", participants);

    callback?.({
      success: true,
      data: participants
    });

  } catch (err) {

    console.error("❌ participants update error:", err.message);

    callback?.({
      success: false,
      message: "Update participants failed"
    });

  }

});


/* =====================================
   PARTICIPANTS DELETE
===================================== */

socket.on("participants:delete", async ({ id }) => {

  if (!id) return;

  console.log("🗑 socket participants:delete", id);

  try {

    await dbClient.delete(`/api/app4/participants/${id}`);

    io.emit("participants:delete", { id });

  } catch (err) {

    console.error("❌ participants delete error:", err.message);

  }

});

}