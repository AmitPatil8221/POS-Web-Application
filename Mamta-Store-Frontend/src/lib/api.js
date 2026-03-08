// Import axios library for making HTTP requests to backend
import axios from 'axios'

// Create axios instance with base URL pointing to backend server
// This means all API calls will automatically prepend this URL
const API = axios.create({
    // Use environment variable if available, otherwise use default localhost URL
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/mamta',
    headers: {
        'Content-Type': 'application/json', // Tell server we're sending JSON data
    },
})

// Authentication API calls - handles login and password reset
export const authAPI = {
    // Login user with username and password
    login: (username, password) => API.post('/auth/login', { username, password }),

    // Request OTP for password reset (sends email)
    requestPasswordResetOTP: (email) =>
        API.post('/auth/password-reset/request-otp', { email }),

    // Verify the OTP entered by user
    verifyPasswordResetOTP: (email, otp) =>
        API.post('/auth/password-reset/verify-otp', { email, otp }),

    // Reset password with verified OTP
    resetPassword: (email, otp, newPassword) =>
        API.post('/auth/password-reset/reset', { email, otp, newPassword }),
}

// Products API calls - handles product management
export const productsAPI = {
    // Get all products from database
    getAllProducts: () => API.get('/products'),

    // Add new product to database
    addProduct: (productData) => API.post('/products', productData),

    // Update existing product details
    updateProduct: (productId, productData) => API.put(`/products/${productId}`, productData),

    // Update only the stock quantity of a product
    updateStock: (productId, stock) => API.put(`/products/stock/${productId}`, { stock }),

    // Delete a product from database
    deleteProduct: (productId) => API.delete(`/products/${productId}`),

    // Get purchase/sale history of a specific product
    getProductHistory: (productId) => API.get(`/products/${productId}/history`),
}

// Sales API calls - handles sales bills and transactions
export const salesAPI = {
    // Save a new sales bill to database
    saveBill: (billData) => API.post('/sales', billData),

    // Get all sales bills (pass todayOnly=true to get only today's bills)
    getBills: (todayOnly = false) => API.get(`/sales${todayOnly ? '?today=true' : ''}`),

    // Update payment information for a bill
    updateBillPayment: (billId, paymentData) => API.put(`/sales/${billId}`, paymentData),

    // Mark that WhatsApp message was sent for this bill
    updateWhatsappSent: (billId) => API.put(`/sales/${billId}/whatsapp`),
}

// Purchases API calls - handles purchase bills from suppliers
export const purchasesAPI = {
    // Save a new purchase bill to database
    savePurchaseBill: (purchaseData) => API.post('/purchases', purchaseData),

    // Get all purchase bills
    getPurchases: () => API.get('/purchases'),

    // Update payment information for a purchase bill
    updatePurchasePayment: (billId, paymentData) => API.put(`/purchases/${billId}`, paymentData),
}

// Users API calls - handles employee/user management
export const usersAPI = {
    // Get all users/employees
    getAllUsers: () => API.get('/users'),

    // Add new user/employee
    addUser: (userData) => API.post('/users', userData),

    // Delete a user/employee
    deleteUser: (userId) => API.delete(`/users/${userId}`),

    // Update login credentials (username/password)
    updateCredentials: (credentialsData) => API.put('/users/credentials', credentialsData),
}

// Export the axios instance as default for custom API calls if needed
export default API
