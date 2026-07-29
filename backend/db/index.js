const { Pool } = require('pg');
require('dotenv').config();

// Create a new pool using the environment variables
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Test the database connection
pool.connect()
  .then(() => console.log('Connected to PostgreSQL successfully!'))
  .catch((err) => console.error('Database connection error:', err));

// Export a generic query function
module.exports = {
  query: (text, params) => pool.query(text, params),
};
