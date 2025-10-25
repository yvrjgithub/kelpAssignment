require('dotenv').config();
const express = require('express');
const { initializeDatabase } = require('./config/database');
const csvRoutes = require('./routes/csv.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/csv', csvRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'CSV to JSON API is running' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'CSV to JSON Converter API',
    endpoints: {
      health: 'GET /health',
      processCSV: 'POST /api/csv/process',
      clearUsers: 'DELETE /api/csv/clear'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Initialize database and start server
async function startServer() {
  try {
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`📁 CSV File Path: ${process.env.CSV_FILE_PATH}`);
      console.log(`💾 Database: ${process.env.DB_NAME}@${process.env.DB_HOST}`);
      console.log(`\nAvailable endpoints:`);
      console.log(`  - GET  http://localhost:${PORT}/`);
      console.log(`  - GET  http://localhost:${PORT}/health`);
      console.log(`  - POST http://localhost:${PORT}/api/csv/process`);
      console.log(`  - DELETE http://localhost:${PORT}/api/csv/clear\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();