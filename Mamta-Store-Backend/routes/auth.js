// Import Express to create router
const express = require('express')
// Import database connection pool
const pool = require('../utils/db')
// Import utility to format API responses
const { createResult } = require('../utils/result')
// Import bcrypt for password hashing/comparison
const bcrypt = require('bcrypt')
// Import configuration (contains salt rounds for bcrypt)
const config = require('../utils/config')
// Import email service to send OTP emails
const { sendOTPEmail } = require('../utils/emailService')

// Create Express router to handle authentication routes
const router = express.Router()

// Function to generate a random 6-digit OTP (One-Time Password)
function generateOTP() {
    // Generate random number between 100000 and 999999
    return Math.floor(100000 + Math.random() * 900000).toString()
}

// LOGIN ROUTE - Handles user login
router.post('/login', (req, res) => {
    // Extract username and password from request body
    const { username, password } = req.body

    // SQL query to find user by username
    const query = `
    SELECT id, username, password, role 
    FROM users 
    WHERE username = ?
  `

    // Execute database query
    pool.query(query, [username], (err, rows) => {
        // If database error occurs
        if (err) {
            res.send(createResult(err))
        } 
        // If no user found with this username
        else if (rows.length === 0) {
            res.send(createResult('Invalid credentials'))
        } 
        // User found, now verify password
        else {
            const user = rows[0]

            // Check if password is hashed (bcrypt hashes start with $2a$, $2b$, or $2y$)
            if (user.password.startsWith('$2')) {
                // Password is hashed, use bcrypt to compare
                bcrypt.compare(password, user.password, (err, isMatch) => {
                    if (err) {
                        res.send(createResult(err))
                    } 
                    // Password doesn't match
                    else if (!isMatch) {
                        res.send(createResult('Invalid credentials'))
                    } 
                    // Password matches - login successful
                    else {
                        res.send(createResult(null, { id: user.id, username: user.username, role: user.role }))
                    }
                })
            } else {
                // Password is plain text (old format), compare directly
                if (password === user.password) {
                    res.send(createResult(null, { id: user.id, username: user.username, role: user.role }))
                } else {
                    res.send(createResult('Invalid credentials'))
                }
            }
        }
    })
})

// PASSWORD RESET STEP 1: REQUEST OTP (send to registered email)
router.post('/password-reset/request-otp', async (req, res) => {
    // Extract email from request body
    const { email } = req.body

    // Validate email is provided
    if (!email) {
        return res.status(400).send(createResult('Email is required'))
    }

    try {
        // Check if email exists in database and user is active
        const [users] = await pool
            .promise()
            .query('SELECT id FROM users WHERE email = ? AND is_active = TRUE', [email])

        // If email not found
        if (users.length === 0) {
            return res.status(404).send(createResult('Email not registered'))
        }

        const userId = users[0].id
        // Generate 6-digit OTP
        const otp = generateOTP()

        // Invalidate any previous unused OTPs for this user (security measure)
        await pool
            .promise()
            .query('UPDATE password_resets SET used = TRUE WHERE user_id = ? AND used = FALSE', [userId])

        // Store new OTP in database (valid for 10 minutes)
        const [insertRes] = await pool
            .promise()
            .query(
                'INSERT INTO password_resets (user_id, otp, expires_at, used) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), FALSE)',
                [userId, otp]
            )

        // Send OTP to user's email
        const result = await sendOTPEmail(email, otp)
        
        // If email sending failed
        if (!result.success) {
            // Mark this OTP as used so it can't be reused if email sending failed
            await pool
                .promise()
                .query('UPDATE password_resets SET used = TRUE WHERE id = ?', [insertRes.insertId])

            return res.status(500).send(createResult('Failed to send email: ' + result.error))
        }

        // Email sent successfully
        return res.send(createResult(null, { message: 'OTP sent successfully' }))
    } catch (err) {
        // Handle any errors
        return res.status(500).send(createResult(err))
    }
})

// PASSWORD RESET STEP 2: VERIFY OTP
router.post('/password-reset/verify-otp', async (req, res) => {
    // Extract email and OTP from request body
    const { email, otp } = req.body

    // Validate both email and OTP are provided
    if (!email || !otp) {
        return res.status(400).send(createResult('Email and OTP are required'))
    }

    try {
        // Find user by email
        const [users] = await pool
            .promise()
            .query('SELECT id FROM users WHERE email = ? AND is_active = TRUE', [email])

        // If email not found
        if (users.length === 0) {
            return res.status(404).send(createResult('Email not registered'))
        }

        const userId = users[0].id

        // Check if OTP is valid (correct, not used, not expired)
        const [rows] = await pool
            .promise()
            .query(
                'SELECT id FROM password_resets WHERE user_id = ? AND otp = ? AND used = FALSE AND expires_at > NOW() ORDER BY id DESC LIMIT 1',
                [userId, otp]
            )

        // If OTP is incorrect or expired
        if (rows.length === 0) {
            return res.status(400).send(createResult('Incorrect or expired OTP'))
        }

        // OTP is valid
        return res.send(createResult(null, { message: 'OTP verified' }))
    } catch (err) {
        return res.status(500).send(createResult(err))
    }
})

// PASSWORD RESET STEP 3: RESET PASSWORD
router.post('/password-reset/reset', async (req, res) => {
    // Extract email, OTP, and new password from request body
    const { email, otp, newPassword } = req.body

    // Validate all required fields are provided
    if (!email || !otp || !newPassword) {
        return res.status(400).send(createResult('Email, OTP, and newPassword are required'))
    }

    // Validate password length (minimum 6 characters)
    if (String(newPassword).length < 6) {
        return res.status(400).send(createResult('Password must be at least 6 characters'))
    }

    try {
        // Find user by email
        const [users] = await pool
            .promise()
            .query('SELECT id FROM users WHERE email = ? AND is_active = TRUE', [email])

        // If email not found
        if (users.length === 0) {
            return res.status(404).send(createResult('Email not registered'))
        }

        const userId = users[0].id

        // Verify OTP is still valid
        const [resets] = await pool
            .promise()
            .query(
                'SELECT id FROM password_resets WHERE user_id = ? AND otp = ? AND used = FALSE AND expires_at > NOW() ORDER BY id DESC LIMIT 1',
                [userId, otp]
            )

        // If OTP is incorrect or expired
        if (resets.length === 0) {
            return res.status(400).send(createResult('Incorrect or expired OTP'))
        }

        const resetId = resets[0].id
        
        // Hash the new password using bcrypt for security
        const hashedPassword = await bcrypt.hash(newPassword, config.saltRound)

        // Update user's password in database
        await pool
            .promise()
            .query('UPDATE users SET password = ? WHERE id = ? AND is_active = TRUE', [hashedPassword, userId])

        // Mark OTP as used so it can't be reused
        await pool
            .promise()
            .query('UPDATE password_resets SET used = TRUE WHERE id = ?', [resetId])

        // Password reset successful
        return res.send(createResult(null, { message: 'Password reset successful' }))
    } catch (err) {
        return res.status(500).send(createResult(err))
    }
})

// Export router so it can be used in server.js
module.exports = router
