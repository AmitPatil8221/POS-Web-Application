// Load environment variables from .env file into process.env
// silent: true prevents dotenv from showing informational messages
require('dotenv').config({ silent: true })

// Import Express framework to create web server
const express = require('express')

// Import CORS to allow frontend (different port) to access backend
const cors = require('cors')

// Import route handlers for different features
const authRouter = require('./routes/auth')           // Login, password reset
const productsRouter = require('./routes/products')   // Product management
const purchasesRouter = require('./routes/purchases') // Purchase bills
const salesRouter = require('./routes/sales')         // Sales bills
const usersRouter = require('./routes/users')         // User management

// Create Express application instance
const app = express()

// Enable CORS - allows frontend to make requests to backend
app.use(cors())

// Enable JSON parsing - allows backend to read JSON data from requests
app.use(express.json())

// Register route handlers - map URL paths to their handlers
app.use('/mamta/auth', authRouter)           // All /mamta/auth/* requests go to authRouter
app.use('/mamta/products', productsRouter)   // All /mamta/products/* requests go to productsRouter
app.use('/mamta/purchases', purchasesRouter) // All /mamta/purchases/* requests go to purchasesRouter
app.use('/mamta/sales', salesRouter)         // All /mamta/sales/* requests go to salesRouter
app.use('/mamta/users', usersRouter)         // All /mamta/users/* requests go to usersRouter

// Start the server on port 4000
app.listen(4000, () => {
    console.log('Server started on port 4000')
})
