const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Store connected users and their data
const connectedUsers = new Map();
const reactionCounts = {
  thumbsUp: 0,
  heart: 0,
  celebration: 0
};

// Store drawing data
const drawingData = [];

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Handle user joining
  socket.on('user-join', (userData) => {
    connectedUsers.set(socket.id, {
      id: socket.id,
      name: userData.name,
      emoji: userData.emoji,
      joinedAt: new Date()
    });

    // Send current state to the new user
    socket.emit('initial-data', {
      users: Array.from(connectedUsers.values()),
      reactions: reactionCounts,
      drawingData: drawingData
    });

    // Broadcast updated user list to all clients
    io.emit('users-updated', Array.from(connectedUsers.values()));
    
    console.log(`${userData.name} ${userData.emoji} joined`);
  });

  // Handle reactions
  socket.on('reaction', (reactionType) => {
    if (reactionCounts.hasOwnProperty(reactionType)) {
      reactionCounts[reactionType]++;
      io.emit('reactions-updated', reactionCounts);
      console.log(`Reaction ${reactionType}: ${reactionCounts[reactionType]}`);
    }
  });

  // Handle drawing events
  socket.on('drawing-start', (data) => {
    socket.broadcast.emit('drawing-start', data);
  });

  socket.on('drawing-draw', (data) => {
    drawingData.push(data);
    socket.broadcast.emit('drawing-draw', data);
  });

  socket.on('drawing-end', () => {
    socket.broadcast.emit('drawing-end');
  });

  // Handle clearing canvas
  socket.on('clear-canvas', () => {
    drawingData.length = 0; // Clear the drawing data array
    io.emit('canvas-cleared');
    console.log('Canvas cleared by user');
  });

  // Handle user disconnection
  socket.on('disconnect', () => {
    if (connectedUsers.has(socket.id)) {
      const user = connectedUsers.get(socket.id);
      connectedUsers.delete(socket.id);
      
      // Broadcast updated user list to all clients
      io.emit('users-updated', Array.from(connectedUsers.values()));
      
      console.log(`${user.name} ${user.emoji} disconnected`);
    }
  });
});

// Basic route for health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    connectedUsers: connectedUsers.size,
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/health`);
});