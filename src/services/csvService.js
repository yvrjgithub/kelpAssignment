const csvParser = require('../utils/csvParser');
const { insertUsers, getAgeDistribution } = require('../config/database');

class CSVService {
  /**
   * Process CSV file and upload to database
   * @param {string} filePath - Path to CSV file
   * @returns {Promise<Object>} - Processing result
   */
  async processCSV(filePath) {
    try {
      console.log(`\n=== Starting CSV Processing ===`);
      console.log(`Reading file: ${filePath}`);
      
      // Parse CSV to JSON
      const startParse = Date.now();
      const jsonData = await csvParser.parseCSV(filePath);
      console.log(`Parsed ${jsonData.length} records in ${Date.now() - startParse}ms`);
      
      // Transform data for database
      const transformedData = csvParser.transformForDB(jsonData);
      console.log(`Transformed data for database`);
      
      // Insert into database
      const startInsert = Date.now();
      const insertedCount = await insertUsers(transformedData);
      console.log(`Inserted ${insertedCount} records in ${Date.now() - startInsert}ms`);
      
      // Calculate and print age distribution
      console.log(`\n=== Age Distribution Report ===`);
      const distribution = await getAgeDistribution();
      
      console.log('Age-Group\t% Distribution');
      console.log('─────────────────────────────');
      console.log(`< 20\t\t${distribution['< 20']}`);
      console.log(`20 to 40\t${distribution['20 to 40']}`);
      console.log(`40 to 60\t${distribution['40 to 60']}`);
      console.log(`> 60\t\t${distribution['> 60']}`);
      console.log('=================================\n');
      
      return {
        success: true,
        recordsParsed: jsonData.length,
        recordsInserted: insertedCount,
        ageDistribution: distribution
      };
    } catch (error) {
      console.error('Error processing CSV:', error.message);
      throw error;
    }
  }
}

module.exports = new CSVService();