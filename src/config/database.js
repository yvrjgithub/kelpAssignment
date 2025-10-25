const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

/**
 * Initialize database schema
 */
async function initializeDatabase() {
  const client = await pool.connect();
  
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.users (
        id SERIAL4 NOT NULL PRIMARY KEY,
        name VARCHAR NOT NULL,
        age INT4 NOT NULL,
        address JSONB NULL,
        additional_info JSONB NULL
      );
    `);
    
    console.log('Database schema initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Insert users into database
 * @param {Array<Object>} users - Array of user objects
 * @returns {Promise<number>} - Number of inserted records
 */
async function insertUsers(users) {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    let insertedCount = 0;
    
    for (const user of users) {
      const query = `
        INSERT INTO public.users (name, age, address, additional_info)
        VALUES ($1, $2, $3, $4)
      `;
      
      const values = [
        user.name,
        user.age,
        user.address ? JSON.stringify(user.address) : null,
        user.additional_info ? JSON.stringify(user.additional_info) : null
      ];
      
      await client.query(query, values);
      insertedCount++;
    }
    
    await client.query('COMMIT');
    return insertedCount;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Get age distribution of all users
 * @returns {Promise<Object>} - Age distribution report
 */
async function getAgeDistribution() {
  const client = await pool.connect();
  
  try {
    const result = await client.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN age < 20 THEN 1 END) as below_20,
        COUNT(CASE WHEN age >= 20 AND age <= 40 THEN 1 END) as between_20_40,
        COUNT(CASE WHEN age > 40 AND age <= 60 THEN 1 END) as between_40_60,
        COUNT(CASE WHEN age > 60 THEN 1 END) as above_60
      FROM public.users
    `);
    
    const row = result.rows[0];
    const total = parseInt(row.total);
    
    if (total === 0) {
      return {
        '< 20': 0,
        '20 to 40': 0,
        '40 to 60': 0,
        '> 60': 0
      };
    }
    
    return {
      '< 20': Math.round((parseInt(row.below_20) / total) * 100),
      '20 to 40': Math.round((parseInt(row.between_20_40) / total) * 100),
      '40 to 60': Math.round((parseInt(row.between_40_60) / total) * 100),
      '> 60': Math.round((parseInt(row.above_60) / total) * 100)
    };
  } finally {
    client.release();
  }
}

/**
 * Clear all users from database
 */
async function clearUsers() {
  const client = await pool.connect();
  
  try {
    await client.query('TRUNCATE TABLE public.users RESTART IDENTITY');
    console.log('Users table cleared successfully');
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  initializeDatabase,
  insertUsers,
  getAgeDistribution,
  clearUsers
};