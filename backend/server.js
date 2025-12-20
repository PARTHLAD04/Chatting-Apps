const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();
const cors = require('cors');

const bodyParser = require("body-parser");
const db = require("./config/db");

const authRouter = require("./routers/authRouter");
const userRouter = require("./routers/userRouter");
const chatRouter = require("./routers/chatRouter");
const messagesRouter = require("./routers/messageRouter");
const uploadRouter = require("./routers/uploadRouter");

const app = express();
const port = 3000;

// ✅ Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(bodyParser.json());
app.use("/uploads", express.static("uploads"));

/* ---------------- SOCKET.IO SETUP ---------------- */

// ❗ Create HTTP server
const server = http.createServer(app);

// ❗ Attach socket.io
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // change to frontend URL later
    methods: ["GET", "POST"],
    credentials: true
  }
});

const onlineUsers = new Map();

// make io accessible inside routes
app.set("io", io);

// Socket events
io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  socket.on("user-online", (userId) => {
    socket.userId = userId;
    onlineUsers.set(userId, socket.id);

    // 🔥 send update to all clients
    io.emit("online-users", Array.from(onlineUsers.keys()));
  });

  socket.on("setup", (user) => {
    socket.join(user._id); // join room named by userId
    console.log(`User ${user._id} joined room`);
  });

  socket.on("disconnect", () => {
    if (socket.userId) {
      onlineUsers.delete(socket.userId);

      // 🔥 auto update frontend
      io.emit("online-users", Array.from(onlineUsers.keys()));
    }
  });
});


/* ---------------- START SERVER ---------------- */


// ✅ Routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/chats", chatRouter);
app.use("/api/messages", messagesRouter);
app.use("/api/upload", uploadRouter);

// ✅ Default route
app.get("/", (req, res) => {
  res.send("Hello World!");
});

server.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
