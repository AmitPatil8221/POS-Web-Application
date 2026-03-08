import { useCallback, useState } from 'react'
import { authAPI, productsAPI, salesAPI, purchasesAPI, usersAPI } from '@/lib/api'

export const useAPI = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [data, setData] = useState(null)

    const execute = useCallback(async (apiCall) => {
        try {
            setLoading(true)
            setError(null)
            const response = await apiCall()
            setData(response.data)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'An error occurred'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    return { data, loading, error, execute }
}

/**
 * Custom hook for login
 */
export const useLogin = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const login = useCallback(async (username, password) => {
        try {
            setLoading(true)
            setError(null)
            const response = await authAPI.login(username, password)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Login failed'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    return { login, loading, error }
}

/**
 * Custom hook for products
 */
export const useProducts = () => {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const getAllProducts = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)
            const response = await productsAPI.getAllProducts()
            setProducts(response.data.data)
            return response.data.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch products'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const addProduct = useCallback(async (productData) => {
        try {
            setLoading(true)
            setError(null)
            const response = await productsAPI.addProduct(productData)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to add product'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const updateStock = useCallback(async (productId, stock) => {
        try {
            setError(null)
            const response = await productsAPI.updateStock(productId, stock)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to update stock'
            setError(errorMessage)
            throw err
        }
    }, [])

    const updateProduct = useCallback(async (productId, productData) => {
        try {
            setError(null)
            const response = await productsAPI.updateProduct(productId, productData)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to update product'
            setError(errorMessage)
            throw err
        }
    }, [])

    const deleteProduct = useCallback(async (productId) => {
        try {
            setError(null)
            const response = await productsAPI.deleteProduct(productId)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to delete product'
            setError(errorMessage)
            throw err
        }
    }, [])

    const getProductHistory = useCallback(async (productId) => {
        try {
            setError(null)
            const response = await productsAPI.getProductHistory(productId)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to get product history'
            setError(errorMessage)
            throw err
        }
    }, [])

    return { products, setProducts, loading, error, getAllProducts, addProduct, updateProduct, updateStock, deleteProduct, getProductHistory }
}

/**
 * Custom hook for sales
 */
export const useSales = () => {
    const [bills, setBills] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const saveBill = useCallback(async (billData) => {
        try {
            setLoading(true)
            setError(null)
            const response = await salesAPI.saveBill(billData)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to save bill'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const getBills = useCallback(async (todayOnly = false) => {
        try {
            setLoading(true)
            setError(null)
            const response = await salesAPI.getBills(todayOnly)
            setBills(response.data.data || response.data)
            return response.data.data || response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch bills'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const updateBillPayment = useCallback(async (billId, paymentData) => {
        try {
            setError(null)
            const response = await salesAPI.updateBillPayment(billId, paymentData)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to update payment'
            setError(errorMessage)
            throw err
        }
    }, [])

    return { saveBill, getBills, bills, setBills, loading, error, updateBillPayment }
}

/**
 * Custom hook for purchases
 */
export const usePurchases = () => {
    const [purchases, setPurchases] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const savePurchaseBill = useCallback(async (purchaseData) => {
        try {
            setLoading(true)
            setError(null)
            const response = await purchasesAPI.savePurchaseBill(purchaseData)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to save purchase bill'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const getPurchases = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)
            const response = await purchasesAPI.getPurchases()
            setPurchases(response.data.data || response.data)
            return response.data.data || response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch purchases'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const updatePurchasePayment = useCallback(async (billId, paymentData) => {
        try {
            setError(null)
            const response = await purchasesAPI.updatePurchasePayment(billId, paymentData)
            return response.data
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to update payment'
            setError(errorMessage)
            throw err
        }
    }, [])

    return { savePurchaseBill, getPurchases, purchases, setPurchases, loading, error, updatePurchasePayment }
}

/**
 * Custom hook for users/employees
 */
export const useUsers = () => {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const getAllUsers = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)
            const response = await usersAPI.getAllUsers()
            const payload = response.data
            if (payload?.status === 'error') {
                throw new Error(payload.error || 'Failed to fetch users')
            }
            const rows = payload?.data || payload
            setUsers(rows)
            return rows
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch users'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const addUser = useCallback(async (userData) => {
        try {
            setLoading(true)
            setError(null)
            const response = await usersAPI.addUser(userData)
            const payload = response.data
            if (payload?.status === 'error') {
                throw new Error(payload.error || 'Failed to add user')
            }
            return payload
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to add user'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const deleteUser = useCallback(async (userId) => {
        try {
            setLoading(true)
            setError(null)
            const response = await usersAPI.deleteUser(userId)
            const payload = response.data
            if (payload?.status === 'error') {
                throw new Error(payload.error || 'Failed to delete user')
            }
            return payload
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to delete user'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const updateCredentials = useCallback(async (credentialsData) => {
        try {
            setLoading(true)
            setError(null)
            const response = await usersAPI.updateCredentials(credentialsData)
            const payload = response.data
            if (payload?.status === 'error') {
                throw new Error(payload.error || 'Failed to update credentials')
            }
            return payload
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to update credentials'
            setError(errorMessage)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    return { users, setUsers, loading, error, getAllUsers, addUser, deleteUser, updateCredentials }
}
