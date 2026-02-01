// Import mysql2 library to connect to MySQL database
const mysql = require('mysql2')

// Database configuration object with connection details from environment variables
const DB_CONFIG = {
    host: process.env.DB_HOST || 'localhost',        // Database server location
    user: process.env.DB_USER || 'root',             // MySQL username
    password: process.env.DB_PASSWORD || 'manager',  // MySQL password
    database: process.env.DB_NAME || 'mamta_store',  // Name of the database to use
    charset: 'utf8mb4',                              // Character encoding to support Marathi text and emojis
}

// Create a connection pool (manages multiple database connections efficiently)
const pool = mysql.createPool(DB_CONFIG)

/**
 * 🔐 FORCE UTF8MB4 FOR EVERY CONNECTION
 * This ensures Marathi characters display correctly
 * Runs automatically whenever a new connection is created from the pool
 */
pool.on('connection', (connection) => {
    // Set character encoding to utf8mb4 for this connection
    connection.query("SET NAMES utf8mb4");
});

// Test the database connection when the server starts
pool.getConnection((err, connection) => {
    // If there's an error connecting to the database
    if (err) {
        // Check what type of error occurred and show helpful message
        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
            console.error('❌ DATABASE ERROR: Connection lost')
        }
        if (err.code === 'ER_CON_COUNT_ERROR') {
            console.error('❌ DATABASE ERROR: Too many connections')
        }
        if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('❌ DATABASE ERROR: Access denied')
            console.error('   - Username: ' + DB_CONFIG.user)
            console.error('   - Password: ' + (DB_CONFIG.password ? 'Set' : 'Empty'))
        }
        if (err.code === 'ER_BAD_DB_ERROR') {
            console.error('❌ DATABASE ERROR: Database does not exist')
        }
        return // Stop execution if error
    }
    // If connection successful
    if (connection) {
        connection.release() // Release connection back to pool for reuse
        console.log('✅ DATABASE CONNECTION SUCCESSFUL')
    }
})

// Export the pool so other files can use it to query the database
module.exports = pool
