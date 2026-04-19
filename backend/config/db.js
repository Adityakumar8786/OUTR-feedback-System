// ⚠️ Do NOT call dotenv.config() here.
// dotenv is loaded in server.js BEFORE this file is required.
// process.env values are already available when this runs.

const mysql = require('mysql2');

const pool = mysql.createPool({
  host:             process.env.DB_HOST     || 'localhost',
  user:             process.env.DB_USER     || 'root',
  password:         process.env.DB_PASSWORD || '',
  database:         process.env.DB_NAME     || 'outr_feedback',
  waitForConnections: true,
  connectionLimit:  10,
  queueLimit:       0,
  timezone:         '+00:00'
});

// Test connection on startup and log result clearly
pool.getConnection((err, connection) => {
  if (err) {
    console.error('\n❌  DATABASE CONNECTION FAILED');
    console.error('    Code    :', err.code);
    console.error('    Message :', err.message);
    console.error('    Host    :', process.env.DB_HOST);
    console.error('    User    :', process.env.DB_USER);
    console.error('    DB Name :', process.env.DB_NAME);
    console.error('');
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('    FIX: DB_USER or DB_PASSWORD in .env is wrong');
    } else if (err.code === 'ECONNREFUSED') {
      console.error('    FIX: MySQL is not running. Start MySQL service.');
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.error('    FIX: Database "' + process.env.DB_NAME + '" does not exist. Run schema.sql');
    }
    process.exit(1);
  }
  console.log('✅  MySQL connected → ' + process.env.DB_NAME + ' @ ' + process.env.DB_HOST);
  connection.release();
});

module.exports = pool.promise();
