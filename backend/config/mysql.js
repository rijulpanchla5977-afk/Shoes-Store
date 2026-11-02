const mysql = require('mysql2/promise');

const getPoolConfig = () => {
  // 1. Support full database connection URI (e.g. PlanetScale, TiDB, Railway, Aiven MySQL)
  const connectionUri = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (connectionUri) {
    return {
      uri: connectionUri,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ssl: process.env.DB_SSL === 'false' ? undefined : { rejectUnauthorized: false },
    };
  }

  // 2. Individual connection parameters (local XAMPP default or cloud credentials)
  const host = process.env.DB_HOST || '127.0.0.1';
  const isLocal = host === '127.0.0.1' || host === 'localhost';

  const config = {
    host,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    database: process.env.DB_NAME || 'jod_shoes_store',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };

  // Automatically enable SSL for non-local hosts unless DB_SSL is explicitly set to false
  if (process.env.DB_SSL === 'true' || (!isLocal && process.env.DB_SSL !== 'false')) {
    config.ssl = { rejectUnauthorized: false };
  }

  return config;
};

const pool = mysql.createPool(getPoolConfig());

module.exports = pool;
