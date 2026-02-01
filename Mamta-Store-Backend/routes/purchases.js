const express = require('express')
const pool = require('../utils/db')
const { createResult } = require('../utils/result')

const router = express.Router()

// SAVE PURCHASE BILL
router.post('/', (req, res) => {
    const p = req.body

    const query = `
    INSERT INTO purchase_bills
    (bill_no, supplier_name, contact_no, gst_no, payment_date, payment_time, payment_mode, total_purchase_amount)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `

    pool.query(query, [
        p.billNo,
        p.supplierName,
        p.contactNo,
        p.gstNo || '',
        p.paymentDate,
        p.paymentTime,
        p.paymentMode,
        p.totalPurchaseAmount
    ], (err, result) => {
        if (err) {
            res.send(createResult(err))
            return
        }

        const purchaseBillId = result.insertId

        // Save purchase items if provided
        if (p.items && p.items.length > 0) {
            const itemQuery = `
        INSERT INTO purchase_items
        (purchase_bill_id, product_id, cost_price, quantity)
        VALUES ?
      `

            const values = p.items.map(item => [
                purchaseBillId,
                item.productId,
                item.costPrice,
                item.quantity
            ])

            pool.query(itemQuery, [values], (err2) => {
                if (err2) {
                    res.send(createResult(err2))
                    return
                }

                // Update product stock
                const stockUpdateQuery = `
            UPDATE products SET stock = stock + ? WHERE id = ?
          `
                let completed = 0
                p.items.forEach(item => {
                    pool.query(stockUpdateQuery, [item.quantity, item.productId], (err3) => {
                        completed++
                        if (completed === p.items.length) {
                            res.send(createResult(null, { purchaseBillId }))
                        }
                    })
                })
            })
        } else {
            res.send(createResult(null, { purchaseBillId }))
        }
    })
})

// GET ALL PURCHASES WITH ITEMS
router.get('/', (req, res) => {
    const query = `
        SELECT 
            pb.*,
            pi.id as item_id,
            pi.cost_price as item_cost_price,
            pi.quantity as item_quantity,
            p.id as product_id,
            p.name,
            p.name_marathi,
            p.barcode,
            p.mrp,
            p.cost_price,
            p.selling_price,
            p.wholesale_price,
            p.free_item_text,
            p.stock
        FROM purchase_bills pb
        LEFT JOIN purchase_items pi ON pb.id = pi.purchase_bill_id
        LEFT JOIN products p ON pi.product_id = p.id
        ORDER BY pb.bill_no DESC
    `

    pool.query(query, (err, rows) => {
        if (err) {
            res.send(createResult(err))
            return
        }

        const purchasesMap = {}
        rows.forEach(row => {
            if (!purchasesMap[row.id]) {
                purchasesMap[row.id] = {
                    id: row.id,
                    bill_no: row.bill_no,
                    supplier_name: row.supplier_name,
                    contact_no: row.contact_no,
                    gst_no: row.gst_no,
                    payment_date: row.payment_date,
                    payment_time: row.payment_time,
                    payment_mode: row.payment_mode,
                    total_purchase_amount: row.total_purchase_amount,
                    created_at: row.created_at,
                    items: []
                }
            }
            if (row.item_id && row.product_id) {
                purchasesMap[row.id].items.push({
                    id: row.item_id,
                    product_id: row.product_id,
                    cost_price: row.item_cost_price,
                    quantity: row.item_quantity,
                    name: row.name,
                    name_marathi: row.name_marathi,
                    barcode: row.barcode,
                    mrp: row.mrp,
                    selling_price: row.selling_price,
                    wholesale_price: row.wholesale_price,
                    free_item_text: row.free_item_text,
                    stock: row.stock
                })
            }
        })

        res.send(createResult(null, Object.values(purchasesMap)))
    })
})

// UPDATE PURCHASE BILL PAYMENT INFORMATION
router.put('/:billId', (req, res) => {
    const { paymentDate, paymentTime, paymentMode } = req.body
    const billId = req.params.billId

    const query = `
        UPDATE purchase_bills 
        SET payment_date = ?, payment_time = ?, payment_mode = ?
        WHERE id = ?
    `

    pool.query(query, [paymentDate, paymentTime, paymentMode, billId], (err, result) => {
        res.send(createResult(err, result))
    })
})

module.exports = router
