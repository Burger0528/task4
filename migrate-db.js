#!/usr/bin/env node

/**
 * Migration script - Updates the database schema
 * Adds missing columns to existing tables
 */

const connection = require('./src/config/db');

console.log('Starting database migration...\n');

// Check and add columns to the customers table
const addCustomerAddressColumn = () => {
    return new Promise((resolve, reject) => {
        const sql = `ALTER TABLE customers MODIFY COLUMN address VARCHAR(255), CHANGE COLUMN address customer_address VARCHAR(255)`;
        connection.query(sql, (err) => {
            if (err) {
                if (err.code === 'ER_DUP_FIELDNAME' || err.message.includes('customer_address')) {
                    console.log('Column customer_address already exists in customers');
                    resolve();
                } else {
                    console.log('Intentando crear columna customer_address...');
                    const sql2 = `ALTER TABLE customers ADD COLUMN customer_address VARCHAR(255)`;
                    connection.query(sql2, (err) => {
                        if (err && err.code !== 'ER_DUP_FIELDNAME') {
                            console.log('Warning:', err.message);
                        } else {
                            console.log('Column customer_address added to customers');
                        }
                        resolve();
                    });
                }
            } else {
                console.log('Column customer_address updated in customers');
                resolve();
            }
        });
    });
};

// Add columns to the suppliers table
const addSupplierColumns = () => {
    return new Promise((resolve) => {
        const columns = [
            { name: 'supplier_contact', type: 'VARCHAR(255)' },
            { name: 'supplier_phone', type: 'VARCHAR(20)' },
            { name: 'supplier_address', type: 'VARCHAR(255)' }
        ];
        
        let processed = 0;
        
        columns.forEach(col => {
            const sql = `ALTER TABLE suppliers ADD COLUMN ${col.name} ${col.type}`;
            connection.query(sql, (err) => {
                processed++;
                if (err) {
                    if (err.code === 'ER_DUP_FIELDNAME') {
                        console.log(`Column ${col.name} already exists in suppliers`);
                    } else {
                        console.log(`Error adding ${col.name}:`, err.message);
                    }
                } else {
                    console.log(`Column ${col.name} added to suppliers`);
                }
                
                if (processed === columns.length) {
                    resolve();
                }
            });
        });
    });
};

// Add unit_price column to sales
const addSalesUnitPriceColumn = () => {
    return new Promise((resolve) => {
        const sql = `ALTER TABLE sales ADD COLUMN unit_price FLOAT DEFAULT 0`;
        connection.query(sql, (err) => {
            if (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log('Column unit_price already exists in sales');
                } else {
                    console.log('Error adding unit_price:', err.message);
                }
            } else {
                console.log('Column unit_price added to sales');
            }
            resolve();
        });
    });
};

// Change transaction_id type from INT to VARCHAR
const updateTransactionIdColumn = () => {
    return new Promise((resolve) => {
        const sql = `ALTER TABLE sales MODIFY COLUMN transaction_id VARCHAR(50)`;
        connection.query(sql, (err) => {
            if (err) {
                console.log('Error updating transaction_id:', err.message);
            } else {
                console.log('Column transaction_id updated to VARCHAR(50)');
            }
            resolve();
        });
    });
};

// Run all migrations
async function runMigrations() {
    try {
        console.log('Migrating customers table...');
        await addCustomerAddressColumn();
        
        console.log('\nMigrating suppliers table...');
        await addSupplierColumns();
        
        console.log('\nMigrating sales table...');
        await updateTransactionIdColumn();
        await addSalesUnitPriceColumn();
        
        console.log('\nMigration completed successfully\n');
        connection.end();
        process.exit(0);
    } catch (error) {
        console.error('\nMigration error:', error);
        connection.end();
        process.exit(1);
    }
}

runMigrations();
