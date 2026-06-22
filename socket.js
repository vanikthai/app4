import { Server } from "socket.io";
import { initNotifier } from "./realtime/notifier.js";
import dbClient from "./services/dbserver/client.js";

/* NEW MODULE */
import registerApiApp4 from "./socket/apiapp4.js";
import registerChairpersonsSocket from "./socket/chairpersons.js";
import registerParticipantsSocket from "./socket/participants.js";
import registerResponsibleDailyReportSocket from "./socket/responsible_dialy_report.js";

const onlineUsers = new Map();

/* =====================================
   INIT SOCKET SERVER
===================================== */

function initSocket(server) {

  const io = new Server(server, {
    path: "/app4/socket.io",
    cors: {
      origin: "*",
    },
  });

  /* notifier */

  initNotifier(io);

  /* =====================================
     CONNECTION
  ===================================== */

  io.on("connection", async (socket) => {

    const userId =
      socket.handshake.auth?.userId ||
      socket.handshake.query?.userId;

    console.log("🔌 CONNECT:", socket.id, "userId:", userId);

    if (!userId) {

      console.warn("⚠️ Missing userId");
      socket.disconnect(true);
      return;

    }

    // 🔥 เพิ่มตรงนี้
    socket.userId = userId;

    /* =====================================
       REGISTER APP4 SOCKET EVENTS
    ===================================== */

    registerApiApp4(io, socket);
    registerChairpersonsSocket(io, socket);
    registerParticipantsSocket(io, socket);
    registerResponsibleDailyReportSocket(io, socket);

    /* =====================================
       JOIN USER ROOM
    ===================================== */

    socket.join(`user:${userId}`);

    /* =====================================
       FETCH USER INFO
    ===================================== */

    if (!onlineUsers.has(userId)) {

      try {

        const { data } =
          await dbClient.get(`/api/app3/users/${userId}`);

        const user = data?.data;

        if (!user) {

          console.warn("⚠️ user not found:", userId);
          socket.disconnect(true);
          return;

        }

        const userInfo = {

          id: user.id,
          username: user.username,

          avatar: user.profile_picture
            ? `/app4/app4${user.profile_picture}`
            : "/app4/app4/images/default-user.png",

        };

        onlineUsers.set(userId, {
          sockets: new Set(),
          info: userInfo,
        });

      } catch (err) {

        console.error("❌ fetch user error:", err.message);
        socket.disconnect(true);
        return;

      }

    }

    /* =====================================
       ADD SOCKET TO USER
    ===================================== */

    const entry = onlineUsers.get(userId);

    entry.sockets.add(socket.id);

    broadcastOnlineUsers(io);

    /* =====================================
       DISCONNECT
    ===================================== */

    socket.on("disconnect", () => {

      const entry = onlineUsers.get(userId);

      if (entry) {

        entry.sockets.delete(socket.id);

        if (entry.sockets.size === 0) {

          onlineUsers.delete(userId);

        }

      }

      broadcastOnlineUsers(io);

      console.log("❌ DISCONNECT:", socket.id);

    });

  });

}

/* =====================================
   BROADCAST ONLINE USERS
===================================== */

function broadcastOnlineUsers(io) {

  const users =
    Array.from(onlineUsers.values())
      .map((u) => u.info);

  console.log("🟢 ONLINE USERS:", users.length);

  io.emit("onlineUsers", users);

}

export default initSocket;