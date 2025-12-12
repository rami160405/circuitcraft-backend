const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "", // YOUR MySQL password (empty if none)
  database: "circuitcraft"
});

module.exports = pool;
