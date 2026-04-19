// ⚠️ dotenv MUST be the very first line - before any other require
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

// Auto-create uploads folder
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes - import AFTER dotenv is loaded
const authRoutes    = require('./routes/authRoutes');
const adminRoutes   = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const hodRoutes     = require('./routes/hodRoutes');

app.use('/api/auth',    authRoutes);
app.use('/api/admin',   adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/hod',     hodRoutes);

// Health check - use this to verify server is running
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    time: new Date(),
    db: process.env.DB_NAME,
    env: { host: process.env.DB_HOST, user: process.env.DB_USER, dbName: process.env.DB_NAME }
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found` });
});

// Global error handler - prints EXACT error in terminal
app.use((err, req, res, next) => {
  console.error('\n════ SERVER ERROR ════');
  console.error('Route  :', req.method, req.path);
  console.error('Error  :', err.message);
  console.error('Stack  :', err.stack);
  console.error('═════════════════════\n');
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('\n✅  OUTR Feedback System — Backend Started');
  console.log('    Server  : http://localhost:' + PORT);
  console.log('    Health  : http://localhost:' + PORT + '/api/health');
  console.log('    DB Host : ' + process.env.DB_HOST);
  console.log('    DB Name : ' + process.env.DB_NAME);
  console.log('    DB User : ' + process.env.DB_USER);
  console.log('    DB Pass : ' + (process.env.DB_PASSWORD ? '[set]' : '[EMPTY - check .env!]'));
  console.log('');
  console.log('    Admin login : admin@feedback.com');
  console.log('    Password    : password');
  console.log('');
});
