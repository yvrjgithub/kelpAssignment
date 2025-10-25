const fs = require('fs');

class CSVParser {
  /**
   * Parse a single CSV line considering quoted values
   * @param {string} line - CSV line to parse
   * @returns {Array<string>} - Array of values
   */
  parseLine(line) {
    const values = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === ',' && !insideQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current.trim());
    return values;
  }

  /**
   * Convert dot notation to nested object
   * @param {string} key - Property key with dot notation (e.g., "address.city")
   * @param {string} value - Property value
   * @param {Object} obj - Target object to set the value
   */
  setNestedProperty(key, value, obj) {
    const keys = key.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i].trim();
      if (!current[k]) {
        current[k] = {};
      }
      current = current[k];
    }

    const lastKey = keys[keys.length - 1].trim();
    current[lastKey] = value;
  }

  /**
   * Parse CSV file and convert to JSON
   * @param {string} filePath - Path to CSV file
   * @returns {Promise<Array<Object>>} - Array of parsed objects
   */
  async parseCSV(filePath) {
    return new Promise((resolve, reject) => {
      fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
          return reject(new Error(`Failed to read CSV file: ${err.message}`));
        }

        try {
          const lines = data.split('\n').filter(line => line.trim() !== '');
          
          if (lines.length === 0) {
            return reject(new Error('CSV file is empty'));
          }

          const headers = this.parseLine(lines[0]);
          const results = [];

          for (let i = 1; i < lines.length; i++) {
            const values = this.parseLine(lines[i]);
            
            if (values.length !== headers.length) {
              console.warn(`Warning: Line ${i + 1} has ${values.length} values but expected ${headers.length}. Skipping.`);
              continue;
            }

            const obj = {};
            
            for (let j = 0; j < headers.length; j++) {
              const header = headers[j].trim();
              const value = values[j].trim();
              
              if (header && value !== '') {
                this.setNestedProperty(header, value, obj);
              }
            }

            results.push(obj);
          }

          resolve(results);
        } catch (error) {
          reject(new Error(`Failed to parse CSV: ${error.message}`));
        }
      });
    });
  }

  /**
   * Transform parsed JSON to database format
   * @param {Array<Object>} data - Parsed JSON data
   * @returns {Array<Object>} - Transformed data for database
   */
  transformForDB(data) {
    return data.map(item => {
      const transformed = {
        name: '',
        age: null,
        address: null,
        additional_info: {}
      };

      // Extract mandatory fields
      if (item.name) {
        const firstName = item.name.firstName || '';
        const lastName = item.name.lastName || '';
        transformed.name = `${firstName} ${lastName}`.trim();
      }

      if (item.age) {
        transformed.age = parseInt(item.age, 10);
        if (isNaN(transformed.age)) {
          transformed.age = null;
        }
      }

      // Extract address
      if (item.address) {
        transformed.address = item.address;
      }

      // Collect additional info (everything except mandatory fields)
      Object.keys(item).forEach(key => {
        if (key !== 'name' && key !== 'age' && key !== 'address') {
          transformed.additional_info[key] = item[key];
        }
      });

      // Set additional_info to null if empty
      if (Object.keys(transformed.additional_info).length === 0) {
        transformed.additional_info = null;
      }

      return transformed;
    });
  }
}

module.exports = new CSVParser();