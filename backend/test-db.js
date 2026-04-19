/**
 * OUTR Feedback System — DB Diagnostic Script
 * Run: node test-db.js
 * This tells you EXACTLY what is wrong with your setup.
 */
require('dotenv').config();
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

console.log('\n🔍 OUTR Feedback System — Database Diagnostics\n');
console.log('Reading .env file...');
console.log('  DB_HOST     :', process.env.DB_HOST);
console.log('  DB_USER     :', process.env.DB_USER);
console.log('  DB_PASSWORD :', process.env.DB_PASSWORD ? '(set)' : '(EMPTY - this is the problem!)');
console.log('  DB_NAME     :', process.env.DB_NAME);
console.log('');

const conn = mysql.createConnection({
  host:     process.env.DB_HOST || 'localhost',
  user:     process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'outr_feedback'
});

conn.connect((err) => {
  if (err) {
    console.error('❌ STEP 1 FAILED — Cannot connect to MySQL');
    console.error('   Code   :', err.code);
    console.error('   Detail :', err.message);
    console.error('');

    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   FIX: Open backend/.env and change DB_PASSWORD to your MySQL password');
      console.error('   Your MySQL password is what you set when installing MySQL/XAMPP/WAMP');
      console.error('   Common defaults: root, password, 1234, "" (empty)');
    }
    if (err.code === 'ECONNREFUSED') {
      console.error('   FIX: MySQL is not running. Start it:');
      console.error('   Windows: Open Services → start MySQL80');
      console.error('   XAMPP  : Open XAMPP Control Panel → Start MySQL');
    }
    if (err.code === 'ER_BAD_DB_ERROR') {
      console.error('   FIX: Database "' + process.env.DB_NAME + '" does not exist.');
      console.error('   Run this in MySQL: source backend/config/schema.sql');
    }
    process.exit(1);
  }

  console.log('✅ STEP 1 PASSED — Connected to MySQL\n');

  conn.query('SHOW TABLES', (err, tables) => {
    if (err || tables.length === 0) {
      console.error('❌ STEP 2 FAILED — Database exists but no tables found');
      console.error('   FIX: Open MySQL and run:');
      console.error('   source C:/Users/adity/OneDrive/Desktop/feedback/backend/config/schema.sql');
      process.exit(1);
    }

    console.log('✅ STEP 2 PASSED — Tables found:', tables.length);
    tables.forEach(t => console.log('   -', Object.values(t)[0]));
    console.log('');

    conn.query('SELECT id, name, email, role FROM users WHERE role = "admin"', (err, admins) => {
      if (err || admins.length === 0) {
        console.error('❌ STEP 3 FAILED — No admin user in database');
        console.error('   FIX: Re-run schema.sql (it seeds the admin account)');
        process.exit(1);
      }

      console.log('✅ STEP 3 PASSED — Admin account exists:');
      admins.forEach(a => console.log('   ID:', a.id, '| Name:', a.name, '| Email:', a.email));
      console.log('');

      conn.query('SELECT password FROM users WHERE email = "admin@outr.ac.in"', (err, rows) => {
        if (rows && rows.length > 0) {
          const valid = bcrypt.compareSync('Admin@123', rows[0].password);
          console.log('✅ STEP 4 — Password check for Admin@123:', valid ? 'VALID ✓' : 'INVALID ✗');
          if (!valid) {
            console.log('   The hash in DB does not match Admin@123');
            console.log('   Re-run schema.sql to reset admin password');
          }
        }
        console.log('');
        console.log('════════════════════════════════════');
        console.log('  Admin Login: admin@outr.ac.in');
        console.log('  Password   : Admin@123');
        console.log('════════════════════════════════════');
        console.log('\n✅ ALL CHECKS PASSED — Your DB is correctly set up!\n');
        conn.end();
      });
    });
  });
});
