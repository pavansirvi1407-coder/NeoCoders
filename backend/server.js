// ============================================
// AEGISONE - NODE.JS BACKEND (MongoDB Auth)
// ============================================

const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIO = require('socket.io');
const mongoose = require('mongoose');
const twilio = require('twilio');
require('dotenv').config();

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/aegisone';
mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Twilio setup
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// ============================================
// ROUTES
// ============================================

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// ============================================
// WEBSOCKET HANDLING
// ============================================

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('join_room', (data) => {
    socket.join(data.userId);
    console.log(`User ${data.userId} joined room`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log('');
  console.log('🚀 ========================================');
  console.log('   AegisOne Server Started (MongoDB)');
  console.log('========================================= 🚀');
  console.log('');
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log('');
  console.log('✅ Modules Active:');
  console.log('   📱 Health Emergency Response');
  console.log('   🚨 Personal Safety & SOS');
  console.log('   🔒 Cybersecurity Reporting');
  console.log('   🏥 Hospital Integration');
  console.log('');
  console.log('🔗 WebSocket server ready for real-time alerts');
  console.log('');
  console.log('Press Ctrl+C to stop the server');
  console.log('');
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close();
    process.exit(0);
  });
});

module.exports = { app, server, io };
