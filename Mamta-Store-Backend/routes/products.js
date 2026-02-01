const express = require('express')
const pool = require('../utils/db')
const { createResult } = require('../utils/result')

const router = express.Router()

// GET ALL PRODUCTS
router.get('/', (req, res) => {
    pool.query('SELECT * FROM products', (err, rows) => {
        if (err) {
            res.send(createResult(err))
        } else {
            const products = rows.map(row => ({
                id: row.id,
                name: row.name,
                nameMarathi: row.name_marathi,
                barcode: row.barcode,
                stock: row.stock,
                mrp: row.mrp,
                costPrice: row.cost_price,
                sellingPrice: row.selling_price,
                wholesalePrice: row.wholesale_price,
                freeItemText: row.free_item_text,
                createdAt: row.created_at
            }))
            res.send(createResult(null, products))
        }
    })
})

// ADD PRODUCT
router.post('/', (req, res) => {
    const p = req.body
    const query = `
    INSERT INTO products
    (name, name_marathi, barcode, stock, mrp, cost_price, selling_price, wholesale_price, free_item_text)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    pool.query(query, [
        p.name,
        p.nameMarathi,
        p.barcode,
        p.stock,
        p.mrp,
        p.costPrice,
        p.sellingPrice,
        p.wholesalePrice,
        p.freeItemText
    ], (err, result) => {
        if (err) {
            res.send(createResult(err))
        } else {
            // Return the created product with its ID
            const createdProduct = {
                id: result.insertId,
                ...p
            }
            res.send(createResult(null, createdProduct))
        }
    })
})

// UPDATE STOCK
router.put('/stock/:id', (req, res) => {
    pool.query(
        'UPDATE products SET stock = ? WHERE id = ?',
        [req.body.stock, req.params.id],
        (err, result) => {
            res.send(createResult(err, result))
        }
    )
})

// UPDATE PRODUCT
router.put('/:id', (req, res) => {
    const p = req.body
    const query = `
        UPDATE products 
        SET barcode = ?, mrp = ?, cost_price = ?, selling_price = ?, wholesale_price = ?, free_item_text = ?
        WHERE id = ?
    `
    pool.query(query, [
        p.barcode,
        p.mrp,
        p.costPrice,
        p.sellingPrice,
        p.wholesalePrice,
        p.freeItemText,
        req.params.id
    ], (err, result) => {
        res.send(createResult(err, result))
    })
})

// DELETE PRODUCT
router.delete('/:id', (req, res) => {
    pool.query('DELETE FROM purchase_items WHERE product_id = ?', [req.params.id], (err1) => {
        if (err1) return res.send(createResult(err1))
        pool.query('DELETE FROM sales_items WHERE product_id = ?', [req.params.id], (err2) => {
            if (err2) return res.send(createResult(err2))
            pool.query('DELETE FROM products WHERE id = ?', [req.params.id], (err3, result) => {
                res.send(createResult(err3, result))
            })
        })
    })
})

// GET PRODUCT PURCHASE HISTORY
router.get('/:id/history', (req, res) => {
    const query = `
        SELECT pb.supplier_name, pb.payment_date, pi.cost_price, pi.quantity
        FROM purchase_items pi
        JOIN purchase_bills pb ON pi.purchase_bill_id = pb.id
        WHERE pi.product_id = ?
        ORDER BY pb.payment_date DESC
        LIMIT 1
    `
    pool.query(query, [req.params.id], (err, rows) => {
        if (err) {
            res.send(createResult(err))
        } else {
            const history = rows.length > 0 ? {
                supplierName: rows[0].supplier_name,
                purchaseDate: rows[0].payment_date,
                costPrice: rows[0].cost_price,
                quantity: rows[0].quantity
            } : null
            res.send(createResult(null, history))
        }
    })
})

module.exports = router
