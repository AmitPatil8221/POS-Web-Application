import { Routes, Route, Navigate, useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import LoginPage from "../components/login-page"
import POSDashboard from "../components/pos-dashboard"
import AdminInterface from "../components/admin-interface"
import { useSales } from "@/hooks/useApi"

export default function AppRoutes() {
    const [userRole, setUserRole] = useState(null)
    const [currentUser, setCurrentUser] = useState(null)
    const [savedBills, setSavedBills] = useState([])
    const navigate = useNavigate()
    const { getBills } = useSales()

    // Fetch bills when user logs in
    useEffect(() => {
        if (userRole) {
            getBills(true).then((bills) => {
                if (bills && Array.isArray(bills)) {
                    setSavedBills(bills)
                }
            }).catch((err) => {
                console.error('Failed to fetch bills:', err)
            })
        }
    }, [userRole, getBills])

    const handleLogin = (role, username) => {
        if (role) {
            setUserRole(role)
            setCurrentUser(username)
            navigate('/mamta/pos')
        }
    }

    const handleLogout = () => {
        setUserRole(null)
        setCurrentUser(null)
        setSavedBills([])
        navigate('/mamta/login')
    }

    return (
        <Routes>
            {/* Login Route */}
            <Route
                path="/mamta/login"
                element={<LoginPage onLogin={handleLogin} />}
            />

            {/* POS Dashboard Route */}
            <Route
                path="/mamta/pos"
                element={
                    userRole ? (
                        <POSDashboard userRole={userRole} currentUser={currentUser} onLogout={handleLogout} mode="pos" savedBills={savedBills} setSavedBills={setSavedBills} />
                    ) : (
                        <Navigate to="/mamta/login" replace />
                    )
                }
            />

            {/* Daily Sales Report Route */}
            <Route
                path="/mamta/pos/dailysales"
                element={
                    userRole ? (
                        <POSDashboard userRole={userRole} currentUser={currentUser} onLogout={handleLogout} mode="dailysales" savedBills={savedBills} setSavedBills={setSavedBills} />
                    ) : (
                        <Navigate to="/mamta/login" replace />
                    )
                }
            />

            {/* Barcode Printing Route */}
            <Route
                path="/mamta/pos/barcode"
                element={
                    userRole ? (
                        <POSDashboard userRole={userRole} currentUser={currentUser} onLogout={handleLogout} mode="barcode" savedBills={savedBills} setSavedBills={setSavedBills} />
                    ) : (
                        <Navigate to="/mamta/login" replace />
                    )
                }
            />

            {/* Admin Interface Route */}
            <Route
                path="/mamta/admin"
                element={
                    userRole === 'admin' ? (
                        <AdminInterface onLogout={handleLogout} savedBills={savedBills} />
                    ) : (
                        <Navigate to="/mamta/login" replace />
                    )
                }
            />

            {/* Default routes */}
            <Route path="/" element={<Navigate to="/mamta/login" replace />} />
            <Route path="*" element={<Navigate to="/mamta/login" replace />} />
        </Routes>
    )
}
