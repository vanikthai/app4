import http from "http";
import createApp from "./app.js";
import initSocket from "./socket.js";

const PORT = 6000;

const app = createApp();
const server = http.createServer(app);

initSocket(server);

server.listen(PORT, () => {
  console.log(`APP4 running on port ${PORT}`);
});