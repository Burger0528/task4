const mysql = require('mysql2');
require('dotenv').config();

const DB_HOST     = process.env.DB_HOST     || '127.0.0.1';
const DB_USER     = process.env.DB_USER     || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || 'Asd.123*';
const DB_NAME     = process.env.DB_NAME     || 'logitech_db';

// ── Create DB if it does not exist (without blocking startup) ──────────────
const initConnection = mysql.createConnection({ host: DB_HOST, user: DB_USER, password: DB_PASSWORD });
initConnection.connect((err) => {
    if (err) {
        console.error('MySQL not available at startup:', err.message);
        console.error('Verify that MySQL is running and credentials are correct.');
        return; // Do not throw here — app can still start
    }
    initConnection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``, (e) => {
        if (e) console.error('Error creating DB:', e.message);
        else   console.log(`Database "${DB_NAME}" is ready`);
        initConnection.end();
    });
});

// ── Connection pool — more robust than createConnection ────────────────────
const pool = mysql.createPool({
    host:               DB_HOST,
    user:               DB_USER,
    password:           DB_PASSWORD,
    database:           DB_NAME,
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0
});

pool.getConnection((err, conn) => {
    if (err) {
        console.error('Could not connect to MySQL:', err.message);
        return;
    }
    console.log('Connected to MySQL:', DB_NAME);

    const ddl = [
        `CREATE TABLE IF NOT EXISTS customers (
            id         INT AUTO_INCREMENT PRIMARY KEY,
            customer_name       VARCHAR(255) NOT NULL,
            customer_email      VARCHAR(255) NOT NULL UNIQUE,
            customer_phone      VARCHAR(20),
            customer_address    VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS suppliers (
            id         INT AUTO_INCREMENT PRIMARY KEY,
            supplier_name       VARCHAR(255) NOT NULL,
            supplier_email      VARCHAR(255) UNIQUE,
            supplier_address    VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS inventory (
            id                  INT AUTO_INCREMENT PRIMARY KEY,
            product_category    VARCHAR(255) NOT NULL,
            product_name        VARCHAR(255) NOT NULL,
            unit_price          DECIMAL(12,2),
            quantity            DECIMAL(10,2) DEFAULT 0,
            sku_product         VARCHAR(50),
            total_line_value    DECIMAL(12,2) DEFAULT 0,
            created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS sales (
            id                    INT AUTO_INCREMENT PRIMARY KEY,
            transaction_id        VARCHAR(50) NOT NULL UNIQUE,
            customer_id           INT NOT NULL,
            date                  DATETIME,
            supplier_id           INT NOT NULL,
            inventory_id          INT NOT NULL,
            created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id)   REFERENCES customers(id),
            FOREIGN KEY (supplier_id)   REFERENCES suppliers(id),
            FOREIGN KEY (inventory_id)  REFERENCES inventory(id)
        )`
    ];

    let pending = ddl.length;
    ddl.forEach(sql => conn.query(sql, (e) => {
        if (e) console.error(' DDL error:', e.message);
        if (--pending === 0) conn.release();
    }));
});

module.exports = pool;
