const express = require('express')
const pool = require('../utils/db')
const { createResult } = require('../utils/result')
const bcrypt = require('bcrypt')
const config = require('../utils/config')

const router = express.Router()

// GET all users (employees)
router.get('/', (req, res) => {
    const query = `
        SELECT id, username, role, email, is_active, created_at 
        FROM users 
        WHERE is_active = TRUE
        ORDER BY created_at DESC
    `

    pool.query(query, (err, rows) => {
        if (err) {
            res.send(createResult(err))
        } else {
            res.send(createResult(null, rows))
        }
    })
})

// ADD new user (employee)
router.post('/', async (req, res) => {
    const { username, password, role, email } = req.body

    const hashedPassword = await bcrypt.hash(password, config.saltRound)

    const query = `
        INSERT INTO users (username, password, role, email) 
        VALUES (?, ?, ?, ?)
    `

    pool.query(query, [username, hashedPassword, role, email], (err, result) => {
        if (err) {
            res.send(createResult(err))
        } else {
            res.send(createResult(null, { id: result.insertId, username, role, email }))
        }
    })
})

// DELETE user (soft delete by setting is_active to FALSE)
router.delete('/:id', (req, res) => {
    const { id } = req.params

    const query = `UPDATE users SET is_active = FALSE WHERE id = ?`

    pool.query(query, [id], (err, result) => {
        if (err) {
            res.send(createResult(err))
        } else {
            res.send(createResult(null, { message: 'User deleted successfully' }))
        }
    })
})

module.exports = router
