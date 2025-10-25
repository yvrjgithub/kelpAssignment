const express = require('express');
const csvService = require('../services/csvService');
const { clearUsers } = require('../config/database');

const router = express.Router();

/**
 * POST /api/csv/process
 * Process CSV file from configured location
 */
router.post('/process', async (req, res) => {
  try {
    const filePath = process.env.CSV_FILE_PATH;
    
    if (!filePath) {
      return res.status(400).json({
        success: false,
        error: 'CSV_FILE_PATH not configured in environment variables'
      });
    }

    const result = await csvService.processCSV(filePath);
    
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/csv/clear
 * Clear all users from database
 */
router.delete('/clear', async (req, res) => {
  try {
    await clearUsers();
    
    res.json({
      success: true,
      message: 'All users cleared from database'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;