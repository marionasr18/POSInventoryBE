const mysql = require("mysql2/promise");

function poolOptions() {
  const uri = process.env.DATABASE_URL;
  if (uri) {
    return { uri, waitForConnections: true, connectionLimit: 10 };
  }
  return {
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD ,
    database: process.env.MYSQL_DATABASE || "",
    waitForConnections: true,
    connectionLimit: 10,
  };
}

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool(poolOptions());
  }
  return pool;
}

module.exports = { getPool };
