const pool = require('./mysql');

const connectDB = async () => {
  try {
    const connection = await pool.getConnection();
    const host = process.env.DATABASE_URL ? 'Cloud Database' : `${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || 3306}`;
    console.log(`[MySQL Connected]: Successfully connected to database "${process.env.DB_NAME || 'jod_shoes_store'}" on ${host}`);
    connection.release();
    return true;
  } catch (error) {
    console.warn(
      `[MySQL Notice]: ${error.message}. Local XAMPP MySQL (127.0.0.1:3306) is only reachable in local development. For Vercel production deployment, configure an external cloud-hosted MySQL database (e.g. PlanetScale, TiDB, Aiven, Railway) via DATABASE_URL or DB_HOST.`
    );
    return false;
  }
};

module.exports = connectDB;
