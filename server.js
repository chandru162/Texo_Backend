// server.js
const express = require('express');
const http = require('http');
const socketio = require('socket.io');

const app = express();
const server = http.createServer(app);

const io = socketio(server, {
  cors: {
    origin: '*',
    methods: '*',
    credentials: true,
  },
});

// ✅ LOAD SOCKET LOGIC HERE
// require('./src/socket')(io);

module.exports = { app, server, io };
