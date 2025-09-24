const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { initializeSocket } = require("./socketHandler"); // Import our new handler

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // Adjust for production
  },
});

const PORT = process.env.PORT || 3000;

// Initialize all our socket event listeners
initializeSocket(io);

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
