const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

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
app.use(express.json());
app.use(bodyParser.json());
app.use("/uploads", express.static("uploads"));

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

/* ---------------- SOCKET.IO SETUP ---------------- */

// ❗ Create HTTP server
const server = http.createServer(app);

// ❗ Attach socket.io
const io = new Server(server, {
  cors: {
    origin: "*", // change to frontend URL later
    methods: ["GET", "POST"]
  }
});

// make io accessible inside routes
app.set("io", io);

// Socket events
io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  // user setup
  socket.on("setup", (userData) => {
    socket.join(userData._id);
    socket.emit("connected");
    console.log("User joined room:", userData._id);
  });

  // join chat
  socket.on("join chat", (chatId) => {
    socket.join(chatId);
    console.log("Joined chat:", chatId);
  });

  // typing
  socket.on("typing", (chatId) => {
    socket.in(chatId).emit("typing");
  });

  socket.on("stop typing", (chatId) => {
    socket.in(chatId).emit("stop typing");
  });

  // new message
  socket.on("new message", (message) => {
    const chat = message.chat;

    if (!chat.users) return;

    chat.users.forEach((user) => {
      if (user._id.toString() === message.sender._id.toString()) return;

      socket.to(user._id).emit("message received", message);
    });
  });

  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected:", socket.id);
  });
});

/* ---------------- START SERVER ---------------- */

server.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
