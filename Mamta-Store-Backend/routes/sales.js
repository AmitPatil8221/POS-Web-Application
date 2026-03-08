const express = require('express')
const pool = require('../utils/db')
const { createResult } = require('../utils/result')

const router = express.Router()

// SAVE BILL
router.post('/', (req, res) => {
    const bill = req.body

    const billQuery = `
    INSERT INTO sales_bills
    (bill_no, customer_name, mobile_number, employee_id, total_mrp, total_discount, final_amount, online_payment, card_payment, credit_payment, cash_payment)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `

    pool.query(billQuery, [
        bill.billNo,
        bill.customerName,
        bill.mobileNumber,
        bill.employeeId || 1,
        bill.totalMRP,
        bill.totalDiscount,
        bill.finalAmount,
        bill.onlinePayment || 0,
        bill.cardPayment || 0,
        bill.creditPayment || 0,
        bill.cashPayment || 0
    ], (err, result) => {
        if (err) {
            res.send(createResult(err))
            return
        }

        const billId = result.insertId

        const itemQuery = `
      INSERT INTO sales_items
      (bill_id, product_id, product_name, barcode, mrp, discount, price_per_unit, quantity, total)
      VALUES ?
    `

        const values = bill.items.map(i => [
            billId,
            i.productId || null,
            i.productName,
            i.barcode,
            i.mrp,
            i.discount || 0,
            i.pricePerUnit,
            i.quantity,
            i.total
        ])

        pool.query(itemQuery, [values], (err2) => {
            if (err2) {
                res.send(createResult(err2))
                return
            }

            // Update product stock
            const stockUpdateQuery = `
        UPDATE products SET stock = stock - ? WHERE id = ?
      `
            let completed = 0
            bill.items.forEach(item => {
                pool.query(stockUpdateQuery, [item.quantity, item.productId], (err3) => {
                    completed++
                    if (completed === bill.items.length) {
                        res.send(createResult(null, { billId }))
                    }
                })
            })
        })
    })
})

// GET ALL BILLS WITH ITEMS
router.get('/', (req, res) => {
    const todayOnly = req.query.today === 'true'
    const billsQuery = todayOnly
        ? 'SELECT sb.*, u.username as employee_username FROM sales_bills sb LEFT JOIN users u ON sb.employee_id = u.id WHERE DATE(sb.created_at) = CURDATE() ORDER BY sb.id DESC'
        : 'SELECT sb.*, u.username as employee_username FROM sales_bills sb LEFT JOIN users u ON sb.employee_id = u.id ORDER BY sb.id DESC'

    pool.query(billsQuery, (err, bills) => {
        if (err) {
            res.send(createResult(err))
            return
        }

        // For each bill, fetch its items with product details
        if (bills.length === 0) {
            res.send(createResult(null, []))
            return
        }

        let completedCount = 0
        const billsWithItems = bills.map(bill => ({
            ...bill,
            items: []
        }))

        bills.forEach((bill, billIndex) => {
            const itemsQuery = `
                SELECT si.*, p.id as p_id, p.name, p.name_marathi, p.barcode, p.mrp, p.cost_price, p.selling_price, p.wholesale_price, p.free_item_text, p.stock
                FROM sales_items si
                LEFT JOIN products p ON si.product_id = p.id
                WHERE si.bill_id = ?
            `

            pool.query(itemsQuery, [bill.id], (err2, items) => {
                if (!err2 && items) {
                    billsWithItems[billIndex].items = items
                }
                completedCount++
                if (completedCount === bills.length) {
                    res.send(createResult(null, billsWithItems))
                }
            })
        })
    })
})

// UPDATE BILL PAYMENT INFORMATION
router.put('/:billId', (req, res) => {
    const { onlinePayment, cardPayment, creditPayment, cashPayment } = req.body
    const billId = req.params.billId

    const query = `
        UPDATE sales_bills 
        SET online_payment = ?, card_payment = ?, credit_payment = ?, cash_payment = ?
        WHERE id = ?
    `

    pool.query(query, [onlinePayment || 0, cardPayment || 0, creditPayment || 0, cashPayment || 0, billId], (err, result) => {
        res.send(createResult(err, result))
    })
})

// UPDATE WHATSAPP SENT STATUS
router.put('/:billId/whatsapp', (req, res) => {
    const billId = req.params.billId
    const query = 'UPDATE sales_bills SET whatsapp_sent = 1 WHERE id = ?'
    pool.query(query, [billId], (err, result) => {
        res.send(createResult(err, result))
    })
})

module.exports = router
