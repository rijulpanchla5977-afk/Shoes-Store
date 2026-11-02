const pool = require('./mysql');

const connectDB = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('[MySQL Connected]: Successfully connected to database "jod_shoes_store" on 127.0.0.1:3306');
    connection.release();
    return true;
  } catch (error) {
    console.warn(`[MySQL Notice]: ${error.message}. Please ensure MySQL is running in XAMPP on port 3306.`);
    return false;
  }
};

module.exports = connectDB;
