import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    Trash2,
    Scan,
    Save,
    Printer,
    ShoppingCart,
    Store,
    Calendar,
    Clock,
    Settings,
    UserCheck,
    User,
    LogIn,
    X,
    TrendingUp,
    Calculator,
    Mail,
    ArrowLeft,
    ArrowRight,
    Search,
    QrCode,
    RefreshCw,
    Lock,
    Eye,
    EyeOff,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import AdminInterface from "./admin-interface";
import { authAPI, salesAPI } from "@/lib/api";
import { useProducts, useSales, useUsers } from "@/hooks/useApi";

export default function POSDashboard({ userRole = "cashier", currentUser, onLogout, mode = "pos", savedBills = [], setSavedBills = () => { } }) {
    const navigate = useNavigate();
    const formatToTwoDecimals = (num) => Math.floor(num * 100) / 100;

    const [customerName, setCustomerName] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [billNo, setBillNo] = useState(1);
    const [currentDateTime, setCurrentDateTime] = useState(new Date());
    const [barcode, setBarcode] = useState("");
    const [billItems, setBillItems] = useState([]);
    const [onlinePayment, setOnlinePayment] = useState(0);
    const [cardPayment, setCardPayment] = useState(0);
    const [creditPayment, setCreditPayment] = useState(0);
    const [customerGiven, setCustomerGiven] = useState(0);
    const [pricingMode, setPricingMode] = useState("retail");

    const [searchSuggestions, setSearchSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
    const [errorMessage, setErrorMessage] = useState("");
    const [showNewBillConfirm, setShowNewBillConfirm] = useState(false);

    const [currentEmployee, setCurrentEmployee] = useState(currentUser || "Employee");
    const [showAdminLogin, setShowAdminLogin] = useState(false);
    const [showEmployeeChange, setShowEmployeeChange] = useState(false);
    const [showDailySalesInterface, setShowDailySalesInterface] = useState(false);
    const [showBarcodeInterface, setShowBarcodeInterface] = useState(false);
    const [showPasswordReset, setShowPasswordReset] = useState(false);
    const [showAdminInterface, setShowAdminInterface] = useState(false);

    const [adminUsername, setAdminUsername] = useState("");
    const [adminPassword, setAdminPassword] = useState("");
    const [employeePassword, setEmployeePassword] = useState("");
    const [selectedEmployee, setSelectedEmployee] = useState("");
    const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

    const [resetEmail, setResetEmail] = useState("");
    const [resetType, setResetType] = useState("employee");

    const [billSearchTerm, setBillSearchTerm] = useState("");
    const [whatsappSentBills, setWhatsappSentBills] = useState(new Set());

    const [adminLoginError, setAdminLoginError] = useState("");
    const [employeeChangeError, setEmployeeChangeError] = useState("");

    const [directBillNo, setDirectBillNo] = useState("");
    const [isViewingPreviousBill, setIsViewingPreviousBill] = useState(false);

    const [selectedProducts, setSelectedProducts] = useState(new Set());
    const [barcodeSearchTerm, setBarcodeSearchTerm] = useState("");
    const [productQuantities, setProductQuantities] = useState({});

    const suggestionRefs = useRef([]);

    // Fetch products from backend
    const { products, loading: loadingProducts, error: productsError, getAllProducts } = useProducts();
    const { saveBill, getBills } = useSales();
    const { users, getAllUsers } = useUsers();

    // Initialize products on component mount
    useEffect(() => {
        getAllProducts();
        getAllUsers();
    }, [getAllProducts, getAllUsers]);

    // Initialize bill number from saved bills
    useEffect(() => {
        if (savedBills.length > 0) {
            const highestBillNo = Math.max(...savedBills.map((bill) => bill.billNo || bill.bill_no), 1)
            setBillNo(highestBillNo + 1)
        }
    }, [savedBills.length]);

    // Create product database from API
    const productDatabase = {};
    products.forEach((product, index) => {
        productDatabase[product.id] = {
            id: product.id,
            name: product.name,
            nameMarathi: product.nameMarathi || product.name,
            mrp: product.mrp,
            retailPrice: product.sellingPrice || product.mrp,
            wholesalePrice: product.wholesalePrice || product.mrp,
            costPrice: product.costPrice,
            stock: product.stock,
            barcode: product.barcode,
            freeItemText: product.freeItemText || "",
        };
    });

    const [employees, setEmployees] = useState([]);

    // Update employees when users data changes
    useEffect(() => {
        if (users && Array.isArray(users)) {
            setEmployees(users);
        }
    }, [users]);

    // Employee password reset state
    const [showEmployeePasswordReset, setShowEmployeePasswordReset] = useState(false)
    const [employeeResetName, setEmployeeResetName] = useState("")
    const [employeeResetNewPassword, setEmployeeResetNewPassword] = useState("")
    const [employeeResetConfirmPassword, setEmployeeResetConfirmPassword] = useState("")
    const [showEmployeeResetNewPassword, setShowEmployeeResetNewPassword] = useState(false)
    const [showEmployeeResetConfirmPassword, setShowEmployeeResetConfirmPassword] = useState(false)
    const [employeeResetError, setEmployeeResetError] = useState("")


    // Password reset states for admin
    const [resetStage, setResetStage] = useState("email");
    const [generatedOTP, setGeneratedOTP] = useState("")
    const [enteredOTP, setEnteredOTP] = useState(["", "", "", "", "", ""])
    const [resetPassword, setResetPassword] = useState("")
    const [resetConfirmPassword, setResetConfirmPassword] = useState("")
    const [showResetPassword, setShowResetPassword] = useState(false)
    const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false)
    const [resetError, setResetError] = useState("")


    // Refresh products function
    const refreshProducts = async () => {
        try {
            await getAllProducts();
            const successDiv = document.createElement("div")
            successDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
        Products refreshed successfully!
      </div>
    `
            document.body.appendChild(successDiv)
            setTimeout(() => document.body.removeChild(successDiv), 2000)
        } catch (error) {
            const errorDiv = document.createElement("div")
            errorDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #EF4444; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
        Failed to refresh products!
      </div>
    `
            document.body.appendChild(errorDiv)
            setTimeout(() => document.body.removeChild(errorDiv), 2000)
        }
    }

    // Get highest bill number from saved bills
    const getHighestBillNo = useCallback(() => {
        if (savedBills.length === 0) return billNo
        return Math.max(...savedBills.map((bill) => bill.billNo || bill.bill_no), billNo)
    }, [savedBills, billNo])

    // Format date as DD/MM/YYYY
    const formatDate = useCallback((date) => {
        if (!date) return "-"
        const dateObj = typeof date === 'string' ? new Date(date) : date
        if (isNaN(dateObj.getTime())) return "-"
        const day = dateObj.getDate().toString().padStart(2, "0")
        const month = (dateObj.getMonth() + 1).toString().padStart(2, "0")
        const year = dateObj.getFullYear()
        return `${day}/${month}/${year}`
    }, [])

    const clearCurrentBill = useCallback(() => {
        setCustomerName("")
        setMobileNumber("")
        setBillItems([])
        setOnlinePayment(0)
        setCardPayment(0)
        setCreditPayment(0)
        setCustomerGiven(0)
    }, [])

    const startNewBill = useCallback(() => {
        if (billItems.length > 0) {
            clearCurrentBill()
            const nextBillNo = getHighestBillNo() + 1
            setBillNo(nextBillNo)
        } else {
            clearCurrentBill()
        }
        setIsViewingPreviousBill(false)
        setShowNewBillConfirm(false)
    }, [billItems.length, clearCurrentBill, getHighestBillNo])

    // Navigation functions
    const goToPreviousBill = () => {
        if (billNo > 1) {
            const targetBillNo = billNo - 1
            const savedBill = savedBills.find((bill) => (bill.billNo || bill.bill_no) === targetBillNo)

            if (savedBill) {
                loadBill(savedBill)
                setIsViewingPreviousBill(true)
            } else {
                setBillNo(targetBillNo)
                clearCurrentBill()
                setIsViewingPreviousBill(false)
            }
        }
    }

    const goToNextBill = () => {
        const highestBillNo = getHighestBillNo()
        if (billNo < highestBillNo) {
            const targetBillNo = billNo + 1
            const savedBill = savedBills.find((bill) => (bill.billNo || bill.bill_no) === targetBillNo)

            if (savedBill) {
                loadBill(savedBill)
                setIsViewingPreviousBill(true)
            } else {
                setBillNo(targetBillNo)
                clearCurrentBill()
                setIsViewingPreviousBill(false)
            }
        }
    }

    const goToDirectBill = () => {
        const targetBillNo = Number.parseInt(directBillNo)
        if (targetBillNo >= 1 && targetBillNo <= getHighestBillNo()) {
            const savedBill = savedBills.find((bill) => (bill.billNo || bill.bill_no) === targetBillNo)

            if (savedBill) {
                loadBill(savedBill)
                setIsViewingPreviousBill(true)
            } else {
                setBillNo(targetBillNo)
                clearCurrentBill()
                setIsViewingPreviousBill(false)
            }
            setDirectBillNo("")
        } else {
            alert(`Bill number must be between 1 and ${getHighestBillNo()}`)
        }
    }

    const loadBill = (bill) => {
        setBillNo(bill.billNo || bill.bill_no)
        setCustomerName(bill.customerName || bill.customer_name || "")
        setMobileNumber(bill.mobileNumber || bill.mobile_number || "")

        // Transform items from backend format to frontend format
        let items = bill.items || []
        if (items.length > 0) {
            items = items.map((item, index) => ({
                id: item.id,
                serialNo: index + 1,
                productId: item.product_id || item.productId,
                productName: item.name || item.product_name || item.productName,
                barcode: item.barcode,
                mrp: parseFloat(item.mrp) || 0,
                discount: parseFloat(item.discount) || 0,
                pricePerUnit: parseFloat(item.price_per_unit || item.pricePerUnit) || 0,
                quantity: parseFloat(item.quantity) || 0,
                total: parseFloat(item.total) || 0,
                freeItemText: item.free_item_text || item.freeItemText || "",
                stock: item.stock || 0
            }))
        }

        setBillItems(items)
        const payments = bill.payments || {};
        setOnlinePayment(parseFloat(payments.onlinePayment || bill.online_payment) || 0)
        setCardPayment(parseFloat(payments.cardPayment || bill.card_payment) || 0)
        setCreditPayment(parseFloat(payments.creditPayment || bill.credit_payment) || 0)
        setCustomerGiven(parseFloat(bill.originalCashGiven || payments.cashPayment || bill.cash_payment) || 0)
    }

    // Calculate daily totals from saved bills
    const calculateDailyTotals = () => {
        const today = new Date()
        const todayBills = savedBills.filter((bill) => {
            const billDate = new Date(bill.dateTime || bill.created_at)
            return billDate.toDateString() === today.toDateString()
        })

        const totalSales = todayBills.reduce((sum, bill) => sum + (parseFloat(bill.finalAmount || bill.final_amount) || 0), 0)
        const totalTransactions = todayBills.length

        const cashSales = todayBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            const finalAmount = parseFloat(bill.finalAmount || bill.final_amount) || 0;
            const cashAmount =
                finalAmount -
                (parseFloat(payments.onlinePayment || bill.online_payment) || 0) -
                (parseFloat(payments.cardPayment || bill.card_payment) || 0) -
                (parseFloat(payments.creditPayment || bill.credit_payment) || 0)
            return sum + Math.max(0, cashAmount)
        }, 0)

        const onlineSales = todayBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            return sum + (parseFloat(payments.onlinePayment || bill.online_payment) || 0)
        }, 0)

        const cardSales = todayBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            return sum + (parseFloat(payments.cardPayment || bill.card_payment) || 0)
        }, 0)

        const creditSales = todayBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            return sum + (parseFloat(payments.creditPayment || bill.credit_payment) || 0)
        }, 0)

        return {
            totalSales: Math.round(totalSales),
            totalTransactions,
            cashSales: Math.round(cashSales),
            onlineSales: Math.round(onlineSales),
            cardSales: Math.round(cardSales),
            creditSales: Math.round(creditSales),
            bills: todayBills,
        }
    }

    // Update date and time every second
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentDateTime(new Date())
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    // Admin Login Handler
    const handleAdminLogin = () => {
        if (adminUsername === "admin" && adminPassword === "admin123") {
            setIsAdminLoggedIn(true)
            setShowAdminLogin(false)
            setAdminUsername("")
            setAdminPassword("")
            setAdminLoginError("")
            navigate('/mamta/admin')
        } else {
            setAdminLoginError("Invalid username or password")
        }

    }

    // Employee Change Handler
    const handleEmployeeChange = async () => {
        if (!selectedEmployee || !employeePassword) {
            setEmployeeChangeError("Please select employee and enter password");
            return;
        }

        try {
            const response = await authAPI.login(selectedEmployee, employeePassword);

            if (response.data.status === 'error' || response.data.error) {
                setEmployeeChangeError("Invalid employee password");
                return;
            }

            setCurrentEmployee(selectedEmployee);
            setShowEmployeeChange(false);
            setEmployeePassword("");
            setSelectedEmployee("");
            setEmployeeChangeError("");

            const successDiv = document.createElement("div");
            successDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
        Employee changed successfully!
      </div>
    `;
            document.body.appendChild(successDiv);
            setTimeout(() => document.body.removeChild(successDiv), 2000);
        } catch (err) {
            setEmployeeChangeError("Invalid employee password");
        }
    };

    // Password Reset Handler
    const generateOTP = () => {
        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        setGeneratedOTP(otp)
        return otp
    }

    const handleAdminEmailSubmit = () => {
        if (resetEmail === "amitvpatil8221@gmail.com") {
            generateOTP()
            setResetStage("otp")
            setResetError("")
            // In production, send OTP to email here
        } else {
            setResetError("Invalid admin email!")
        }
    }

    const handleOTPChange = (index, value) => {
        if (value.length > 1) return

        const newOTP = [...enteredOTP]
        newOTP[index] = value
        setEnteredOTP(newOTP)

        // Auto-focus to next input
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus()
        }
    }

    const handleOTPKeyDown = (index, e) => {
        if (e.key === "Backspace" && !enteredOTP[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus()
        }
    }

    const handleVerifyOTP = () => {
        const enteredCode = enteredOTP.join("")
        if (enteredCode === generatedOTP) {
            setResetStage("password")
            setResetError("")
        } else {
            setResetError("Invalid OTP. Please try again.")
        }
    }

    const handleUpdateAdminPassword = () => {
        if (!resetPassword || !resetConfirmPassword) {
            setResetError("Please fill in all fields")
            return
        }

        if (resetPassword.length < 6) {
            setResetError("Password must be at least 6 characters")
            return
        }

        if (resetPassword !== resetConfirmPassword) {
            setResetError("Passwords do not match")
            return
        }

        // Success - close modal
        const successDiv = document.createElement("div")
        successDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
        Password updated successfully!
      </div>
    `
        document.body.appendChild(successDiv)
        setTimeout(() => document.body.removeChild(successDiv), 2000)

        // Reset everything
        setShowPasswordReset(false)
        setResetEmail("")
        setResetStage("email")
        setEnteredOTP(["", "", "", "", "", ""])
        setResetPassword("")
        setResetConfirmPassword("")
        setResetError("")
    }

    const handleResendOTP = () => {
        generateOTP()
        setEnteredOTP(["", "", "", "", "", ""])
        setResetError("")
    }

    const handlePasswordReset = () => {
        if (resetType === "admin") {
            handleAdminEmailSubmit()
        } else {
            // Employee password reset logic (no OTP flow for employees)
            setResetError("")

            if (!selectedEmployee) {
                setResetError("Please select an employee")
                return
            }

            if (!resetPassword || !resetConfirmPassword) {
                setResetError("Please fill in all password fields")
                return
            }

            if (resetPassword.length < 6) {
                setResetError("Password must be at least 6 characters")
                return
            }

            if (resetPassword !== resetConfirmPassword) {
                setResetError("Passwords do not match")
                return
            }

            // Update employee password
            setEmployees({
                ...employees,
                [selectedEmployee]: {
                    ...employees[selectedEmployee],
                    password: resetPassword,
                },
            })

            setShowPasswordReset(false)
            setSelectedEmployee("")
            setResetPassword("")
            setResetConfirmPassword("")
            setResetError("")

            // Show success message
            const successDiv = document.createElement("div")
            successDiv.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
          Password reset successfully!
        </div>
      `
            document.body.appendChild(successDiv)
            setTimeout(() => document.body.removeChild(successDiv), 2000)
        }
    }

    const handleEmployeePasswordReset = () => {
        setEmployeeResetError("")

        if (!employeeResetName) {
            setEmployeeResetError("Please select an employee")
            return
        }

        if (!employeeResetNewPassword || !employeeResetConfirmPassword) {
            setEmployeeResetError("Please fill in all password fields")
            return
        }

        if (employeeResetNewPassword.length < 6) {
            setEmployeeResetError("Password must be at least 6 characters")
            return
        }

        if (employeeResetNewPassword !== employeeResetConfirmPassword) {
            setEmployeeResetError("Passwords do not match")
            return
        }

        // Update employee password
        setEmployees({
            ...employees,
            [employeeResetName]: {
                ...employees[employeeResetName],
                password: employeeResetNewPassword,
            },
        })

        setShowEmployeePasswordReset(false)
        setEmployeeResetName("")
        setEmployeeResetNewPassword("")
        setEmployeeResetConfirmPassword("")
        setEmployeeResetError("")

        // Show success message
        const successDiv = document.createElement("div")
        successDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
        Password reset successfully!
      </div>
    `
        document.body.appendChild(successDiv)
        setTimeout(() => document.body.removeChild(successDiv), 2000)
    }

    // Send Bill to WhatsApp
    const sendBillToWhatsApp = useCallback(
        async (bill) => {
            const billDate = new Date(bill.dateTime || bill.created_at);
            const message = `Hi ${bill.customerName || bill.customer_name || "Customer"},

Your bill from MAMTA Grocery Store:

📋 *Bill Details:*
Bill No: ${bill.billNo || bill.bill_no}
Date: ${formatDate(billDate)}
Time: ${billDate.toLocaleTimeString()}
Cashier: ${bill.employee || bill.employee_name || bill.employee_username}

🛒 *Items:*
${bill.items.map((item) => `• ${item.productName || item.product_name} - Qty: ${item.quantity} - ₹${item.total}`).join("\n")}

💰 *Payment Summary:*
Total Amount: ₹${bill.totalMRP || bill.total_mrp}
Total Discount: ₹${bill.totalDiscount || bill.total_discount}
*Final Amount: ₹${bill.finalAmount || bill.final_amount}*

${(bill.payments?.onlinePayment || bill.online_payment || 0) > 0 ? `Online Payment: ₹${bill.payments?.onlinePayment || bill.online_payment}\n` : ""}${(bill.payments?.cardPayment || bill.card_payment || 0) > 0 ? `Card Payment: ₹${bill.payments?.cardPayment || bill.card_payment}\n` : ""}${(bill.payments?.creditPayment || bill.credit_payment || 0) > 0 ? `Credit Payment: ₹${bill.payments?.creditPayment || bill.credit_payment}\n` : ""}${(bill.payments?.cashPayment || bill.cash_payment || 0) > 0 ? `Cash Payment: ₹${bill.payments?.cashPayment || bill.cash_payment}\n` : ""}

Thank you for shopping with us! 🙏

---
MAMTA Grocery Store`

            const whatsappUrl = `https://wa.me/91${bill.mobileNumber || bill.mobile_number}?text=${encodeURIComponent(message)}`
            window.open(whatsappUrl, "_blank")

            try {
                await salesAPI.updateWhatsappSent(bill.id);
                const data = await getBills(true);
                if (Array.isArray(data)) setSavedBills(data);
            } catch (err) {
                console.error('Failed to update whatsapp status:', err);
            }
        },
        [formatDate, getBills, setSavedBills],
    )

    // Update product quantity for barcode printing
    const updateProductQuantity = (productCode, quantity) => {
        setProductQuantities((prev) => ({
            ...prev,
            [productCode]: Math.max(1, quantity),
        }))
    }

    // Print barcodes for selected products
    const printBarcodes = () => {
        if (selectedProducts.size === 0) {
            alert("Please select products to print barcodes!")
            return
        }

        const barcodeEntries = []

        Array.from(selectedProducts).forEach((productCode) => {
            const product = productDatabase[productCode]
            const quantity = productQuantities[productCode] || 1

            for (let i = 0; i < quantity; i++) {
                barcodeEntries.push({ code: productCode, product, quantity })
            }
        })

        const printContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h1 style="text-align: center; margin-bottom: 30px;">
        MAMTA Grocery Store - Product Barcodes
      </h1>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
        ${barcodeEntries
                .map(({ code, product }) => {
                    return `
              <div style="border: 2px solid #000; padding: 10px; text-align: center; page-break-inside: avoid; width: 250px; height: 180px; display: flex; flex-direction: column; justify-content: space-between;">
                <div style="font-family: 'Courier New', monospace; font-size: 20px; font-weight: bold; margin: 5px 0; letter-spacing: 1px; border: 1px solid #000; padding: 8px; background: repeating-linear-gradient(90deg, #000 0px, #000 2px, #fff 2px, #fff 4px);">
                  ||||| |||| | ||| |||| |||||
                </div>
                <div style="font-size: 16px; font-weight: bold; margin: 5px 0; color: #000;">
                  ${product.nameMarathi}
                </div>
                <div style="font-size: 12px; color: #666; margin: 2px 0;">
                  MRP: ₹${product.mrp}
                </div>
                <div style="font-size: 20px; font-weight: bold; color: #007700; margin: 5px 0;">
                  Price: ₹${product.retailPrice}
                </div>
                <div style="font-family: 'Courier New', monospace; font-size: 14px; font-weight: bold; margin: 5px 0; letter-spacing: 1px; border: 1px solid #000; padding: 5px;">
                  ${code}
                </div>
              </div>
            `
                })
                .join("")}
      </div>
    </div>
  `

        const printWindow = window.open("", "_blank")
        if (printWindow) {
            printWindow.document.write(printContent)
            printWindow.document.close()
            printWindow.print()
        }
    }

    // Handle search input changes with keyboard navigation and quantity updates
    const handleSearchChange = (value) => {
        setBarcode(value)
        setSelectedSuggestionIndex(-1)

        if (value.length > 0 && !value.startsWith("+")) {
            const suggestions = Object.entries(productDatabase)
                .filter(
                    ([code, product]) =>
                        code.includes(value) ||
                        product.name.toLowerCase().includes(value.toLowerCase()) ||
                        product.nameMarathi.includes(value) ||
                        product.barcode?.split(",").some((barcode) => barcode.trim().includes(value)),
                )
                .slice(0, 5)
                .map(([code, product]) => ({ code, product }))

            setSearchSuggestions(suggestions)
            setShowSuggestions(suggestions.length > 0)
        } else {
            setShowSuggestions(false)
        }
    }

    // Handle keyboard navigation in search with scroll into view
    const handleSearchKeyDown = (e) => {
        if (showSuggestions) {
            if (e.key === "ArrowDown") {
                e.preventDefault()
                const newIndex =
                    selectedSuggestionIndex < searchSuggestions.length - 1 ? selectedSuggestionIndex + 1 : selectedSuggestionIndex
                setSelectedSuggestionIndex(newIndex)

                // Scroll into view
                if (suggestionRefs.current[newIndex]) {
                    suggestionRefs.current[newIndex]?.scrollIntoView({
                        behavior: "smooth",
                        block: "nearest",
                    })
                }
            } else if (e.key === "ArrowUp") {
                e.preventDefault()
                const newIndex = selectedSuggestionIndex > 0 ? selectedSuggestionIndex - 1 : selectedSuggestionIndex
                setSelectedSuggestionIndex(newIndex)

                // Scroll into view
                if (suggestionRefs.current[newIndex]) {
                    suggestionRefs.current[newIndex]?.scrollIntoView({
                        behavior: "smooth",
                        block: "nearest",
                    })
                }
            } else if (e.key === "Enter") {
                e.preventDefault()
                if (selectedSuggestionIndex >= 0) {
                    selectSuggestion(searchSuggestions[selectedSuggestionIndex].code)
                } else {
                    handleBarcodeSubmit(e) // Type assertion for form event
                }
            }
        } else if (e.key === "Enter") {
            handleBarcodeSubmit(e) // Type assertion for form event
        }
    }

    const handleBarcodeSubmit = (e) => {
        e.preventDefault()

        // Check if input starts with '+' for quantity update
        if (barcode.startsWith("+") && billItems.length > 0) {
            const quantityToAdd = Number.parseFloat(barcode.slice(1))
            if (!isNaN(quantityToAdd) && quantityToAdd > 0) {
                const lastItem = billItems[billItems.length - 1]
                updateQuantity(lastItem.id, lastItem.quantity + quantityToAdd)
                setBarcode("")
                return
            }
        }

        // Search by product ID
        if (barcode && productDatabase[barcode]) {
            addProductToCart(barcode)
            return
        }

        // Search by barcode (comma-separated), product name, or Marathi name
        const foundProduct = Object.entries(productDatabase).find(
            ([_, product]) =>
                product.barcode?.split(",").some((code) => code.trim() === barcode.trim()) ||
                product.name.toLowerCase().includes(barcode.toLowerCase()) ||
                product.nameMarathi.includes(barcode),
        )

        if (foundProduct) {
            addProductToCart(foundProduct[0])
        } else {
            setErrorMessage("Product not found!")
            setTimeout(() => setErrorMessage(""), 3000)
        }
    }

    const selectSuggestion = (code) => {
        addProductToCart(code)
        setShowSuggestions(false)
    }

    const addProductToCart = (productCode) => {
        const product = productDatabase[productCode]
        if (!product) return

        // Check if product is out of stock
        if (product.stock <= 0) {
            const outOfStockDiv = document.createElement("div")
            outOfStockDiv.innerHTML = `
                <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999;"></div>
                <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 24px; border-radius: 8px; border: 2px solid #EF4444; z-index: 1000; box-shadow: 0 4px 6px rgba(0,0,0,0.1); min-width: 300px;">
                    <div style="text-align: center;">
                        <div style="color: #EF4444; font-size: 18px; font-weight: 600; margin-bottom: 12px;">Product Out of Stock</div>
                        <div style="color: #666; margin-bottom: 16px;">${product.nameMarathi || product.name}</div>
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: #EF4444; color: white; padding: 8px 24px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">OK</button>
                    </div>
                </div>
            `
            document.body.appendChild(outOfStockDiv)
            setBarcode("")
            return
        }

        const price = pricingMode === "retail"
            ? parseFloat(product.retailPrice) || 0
            : parseFloat(product.wholesalePrice) || 0

        const discount = (parseFloat(product.mrp) || 0) - price

        const existingItemIndex = billItems.findIndex(
            (item) => item.productId === product.id
        )

        if (existingItemIndex !== -1) {
            const existingItem = billItems[existingItemIndex]
            updateQuantity(existingItem.id, existingItem.quantity + 1)
        } else {
            const displayName = product.nameMarathi || product.name

            const newItem = {
                id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                serialNo: billItems.length + 1,
                productId: product.id,
                productName: displayName,
                mrp: parseFloat(product.mrp) || 0,
                discount: discount,
                pricePerUnit: price,
                quantity: 1,
                total: price,
                barcode: productCode,
                freeItem: false,
                stock: product.stock,
                freeItemText: product.freeItemText || "",
            }

            setBillItems([...billItems, newItem])
        }

        setBarcode("")
    }

    const updateQuantity = (id, newQuantity) => {
        if (newQuantity < 0.01) return
        setBillItems(
            billItems.map((item) =>
                item.id === id ? { ...item, quantity: parseFloat(newQuantity) || 0, total: (parseFloat(item.pricePerUnit) || 0) * (parseFloat(newQuantity) || 0) } : item,
            ),
        )
    }

    const updateMRP = (id, newMRP) => {
        if (newMRP < 0) return
        setBillItems(
            billItems.map((item) => {
                if (item.id === id) {
                    const mrpVal = parseFloat(newMRP) || 0
                    const priceVal = parseFloat(item.pricePerUnit) || 0
                    const newDiscount = mrpVal - priceVal
                    return {
                        ...item,
                        mrp: mrpVal,
                        discount: newDiscount,
                        total: priceVal * (parseFloat(item.quantity) || 0),
                    }
                }
                return item
            }),
        )
    }

    const updatePrice = (id, newPrice) => {
        if (newPrice < 0) return
        setBillItems(
            billItems.map((item) => {
                if (item.id === id) {
                    const priceVal = parseFloat(newPrice) || 0
                    const mrpVal = parseFloat(item.mrp) || 0
                    const newDiscount = mrpVal - priceVal
                    return {
                        ...item,
                        pricePerUnit: priceVal,
                        discount: newDiscount,
                        total: priceVal * (parseFloat(item.quantity) || 0),
                    }
                }
                return item
            }),
        )
    }

    const updateDiscount = (id, newDiscount) => {
        setBillItems(
            billItems.map((item) => {
                if (item.id === id) {
                    const discountVal = parseFloat(newDiscount) || 0
                    const mrpVal = parseFloat(item.mrp) || 0
                    const newPrice = mrpVal - discountVal
                    return {
                        ...item,
                        discount: discountVal,
                        pricePerUnit: newPrice,
                        total: newPrice * (parseFloat(item.quantity) || 0),
                    }
                }
                return item
            }),
        )
    }

    const deleteItem = (id) => {
        setBillItems(billItems.filter((item) => item.id !== id))
    }

    const totalQuantity = billItems.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0), 0)
    const totalMRP = billItems.reduce((sum, item) => sum + ((parseFloat(item.mrp) || 0) * (parseFloat(item.quantity) || 0)), 0)
    const totalDiscount = billItems.reduce((sum, item) => sum + ((parseFloat(item.discount) || 0) * (parseFloat(item.quantity) || 0)), 0)

    // For viewing previous bills, use stored finalAmount; for new bills, calculate from items
    const calculatedFinalAmount = billItems.reduce((sum, item) => sum + item.total, 0)
    let finalAmount = calculatedFinalAmount || 0
    if (isViewingPreviousBill && savedBills.length > 0) {
        const currentBill = savedBills.find(b => (b.billNo || b.bill_no) === billNo)
        finalAmount = parseFloat(currentBill?.finalAmount || currentBill?.final_amount) || finalAmount
    }

    const totalPaid = (parseFloat(onlinePayment) || 0) + (parseFloat(cardPayment) || 0) + (parseFloat(creditPayment) || 0)
    const cashRequired = Math.max(0, (parseFloat(finalAmount) || 0) - totalPaid)
    const changeToReturn = (parseFloat(customerGiven) || 0) > cashRequired ? (parseFloat(customerGiven) || 0) - cashRequired : 0

    // Dynamic cash required calculation
    const effectiveCashRequired = (parseFloat(customerGiven) || 0) >= cashRequired ? 0 : cashRequired
    const cashRequiredColor = effectiveCashRequired === 0 && (parseFloat(customerGiven) || 0) > 0 ? "text-green-600" : "text-red-600"

    const handleSave = useCallback(async () => {
        if (isViewingPreviousBill) {
            return
        }

        // Validate stock availability for all items
        for (const item of billItems) {
            const product = productDatabase[item.productId];
            if (product && product.stock < item.quantity) {
                const errorDiv = document.createElement("div")
                errorDiv.innerHTML = `
                    <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999;"></div>
                    <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 24px; border-radius: 8px; border: 2px solid #EF4444; z-index: 1000; box-shadow: 0 4px 6px rgba(0,0,0,0.1); min-width: 300px;">
                        <div style="text-align: center;">
                            <div style="color: #EF4444; font-size: 18px; font-weight: 600; margin-bottom: 12px;">Insufficient Stock</div>
                            <div style="color: #666; margin-bottom: 8px;">${item.productName}</div>
                            <div style="color: #666; margin-bottom: 16px;">Available: ${product.stock}, Required: ${item.quantity}</div>
                            <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: #EF4444; color: white; padding: 8px 24px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">OK</button>
                        </div>
                    </div>
                `
                document.body.appendChild(errorDiv)
                return;
            }
        }

        try {
            // Prepare bill data for backend
            const currentEmployeeData = employees.find(emp => emp.username === currentEmployee);
            const billData = {
                billNo,
                customerName,
                mobileNumber,
                employeeId: currentEmployeeData?.id || 1,
                totalMRP: parseFloat(totalMRP) || 0,
                totalDiscount: parseFloat(totalDiscount) || 0,
                finalAmount: Math.round(parseFloat(finalAmount) || 0),
                onlinePayment: parseFloat(onlinePayment) || 0,
                cardPayment: parseFloat(cardPayment) || 0,
                creditPayment: parseFloat(creditPayment) || 0,
                cashPayment: Math.max(
                    0,
                    Math.round(parseFloat(finalAmount) || 0) - (parseFloat(onlinePayment) || 0) - (parseFloat(cardPayment) || 0) - (parseFloat(creditPayment) || 0)
                ),
                items: billItems.map(item => ({
                    productId: item.productId || 0,
                    productName: item.productName,
                    barcode: item.barcode,
                    mrp: parseFloat(item.mrp) || 0,
                    discount: parseFloat(item.discount) || 0,
                    pricePerUnit: parseFloat(item.pricePerUnit) || 0,
                    quantity: parseFloat(item.quantity) || 0,
                    total: parseFloat(item.total) || 0
                }))
            }

            // Call backend API to save the bill
            await saveBill(billData)

            // Reload products to reflect stock changes
            try {
                await getAllProducts()
            } catch (err) {
                console.error('Failed to reload products:', err)
            }

            const actualFinalAmount = Math.round(parseFloat(finalAmount) || 0)
            const actualCashPayment = Math.max(
                0,
                actualFinalAmount - (parseFloat(onlinePayment) || 0) - (parseFloat(cardPayment) || 0) - (parseFloat(creditPayment) || 0)
            )

            const newBill = {
                id: Date.now().toString(),
                billNo,
                customerName,
                mobileNumber,
                dateTime: currentDateTime,
                employee: currentEmployee,
                items: billItems,
                totalMRP: parseFloat(totalMRP) || 0,
                totalDiscount: parseFloat(totalDiscount) || 0,
                finalAmount: actualFinalAmount,
                payments: {
                    onlinePayment: parseFloat(onlinePayment) || 0,
                    cardPayment: parseFloat(cardPayment) || 0,
                    creditPayment: parseFloat(creditPayment) || 0,
                    cashPayment: actualCashPayment,
                },
                originalCashGiven: parseFloat(customerGiven) || 0,
            }

            setSavedBills((prev) => [...prev, newBill])

            // Show success message without OK button
            const successDiv = document.createElement("div")
            successDiv.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
      Bill saved to database successfully!
    </div>
  `
            document.body.appendChild(successDiv)
            setTimeout(() => document.body.removeChild(successDiv), 2000)

            startNewBill()
        } catch (error) {
            console.error('Error saving bill:', error)
            // Show error message
            const errorDiv = document.createElement("div")
            errorDiv.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; background: #EF4444; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
      Error saving bill: ${error.message}
    </div>
  `
            document.body.appendChild(errorDiv)
            setTimeout(() => document.body.removeChild(errorDiv), 3000)
        }
    }, [
        isViewingPreviousBill,
        billItems,
        productDatabase,
        finalAmount,
        onlinePayment,
        cardPayment,
        creditPayment,
        billNo,
        customerName,
        mobileNumber,
        currentDateTime,
        currentEmployee,
        totalMRP,
        totalDiscount,
        customerGiven,
        startNewBill,
    ])

    const handlePrint = useCallback(() => {
        // Auto-save bill before printing if not viewing previous bill
        if (!isViewingPreviousBill && billItems.length > 0) {
            handleSave()
        }

        const currentBill = savedBills.find((bill) => bill.billNo === billNo) || {
            billNo,
            customerName,
            mobileNumber,
            dateTime: currentDateTime,
            employee: currentEmployee,
            items: billItems,
            totalMRP,
            totalDiscount,
            finalAmount,
            payments: {
                onlinePayment,
                cardPayment,
                creditPayment,
                cashPayment: Math.max(0, finalAmount - onlinePayment - cardPayment - creditPayment),
            },
        }

        // Direct print without opening new window
        const printContent = `
      <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="font-size: 24px; font-weight: bold;">MAMTA</h1>
          <p>Grocery Store</p>
        </div>
        
        <div style="margin-bottom: 15px;">
          <p><strong>Bill No:</strong> ${currentBill.billNo}</p>
          <p><strong>Customer:</strong> ${currentBill.customerName || "Walk-in Customer"}</p>
          ${currentBill.mobileNumber ? `<p><strong>Mobile:</strong> ${currentBill.mobileNumber}</p>` : ""}
          <p><strong>Date & Time:</strong> ${formatDate(currentBill.dateTime)} ${currentBill.dateTime.toLocaleTimeString()}</p>
          <p><strong>Cashier:</strong> ${currentBill.employee}</p>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
          <thead>
            <tr style="border-bottom: 1px solid #000;">
              <th style="text-align: left; padding: 5px;">Item</th>
              <th style="text-align: center; padding: 5px;">MRP</th>
              <th style="text-align: center; padding: 5px;">Disc</th>
              <th style="text-align: center; padding: 5px;">Qty</th>
              <th style="text-align: right; padding: 5px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${currentBill.items
                .map(
                    (item) => `
              <tr>
                <td style="padding: 3px; font-size: 12px;">${item.productName}</td>
                <td style="text-align: center; padding: 3px;">₹${item.mrp}</td>
                <td style="text-align: center; padding: 3px;">₹${item.discount}</td>
                <td style="text-align: center; padding: 3px;">${item.quantity}</td>
                <td style="text-align: right; padding: 3px;">₹${item.total}</td>
              </tr>
            `,
                )
                .join("")}
          </tbody>
        </table>
        
        <div style="border-top: 1px solid #000; padding-top: 10px;">
          <p style="text-align: right;">Total MRP: ₹${currentBill.totalMRP}</p>
          <p style="text-align: right;">Total Discount: ₹${currentBill.totalDiscount}</p>
          <p style="text-align: right; font-size: 18px;"><strong>Final Amount: ₹${currentBill.finalAmount}</strong></p>
          <br>
          ${currentBill.payments.onlinePayment > 0 ? `<p style="text-align: right;">Online Payment: ₹${currentBill.payments.onlinePayment}</p>` : ""}
          ${currentBill.payments.cardPayment > 0 ? `<p style="text-align: right;">Card Payment: ₹${currentBill.payments.cardPayment}</p>` : ""}
          ${currentBill.payments.creditPayment > 0 ? `<p style="text-align: right;">Credit Payment: ₹${currentBill.payments.creditPayment}</p>` : ""}
          ${currentBill.payments.cashPayment > 0 ? `<p style="text-align: right;">Cash Payment: ₹${currentBill.payments.cashPayment}</p>` : ""}
          ${changeToReturn > 0 ? `<p style="text-align: right;"><strong>Change to Return: ₹${changeToReturn}</strong></p>` : ""}
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <p>Thank you for shopping with us!</p>
        </div>
      </div>
    `

        // Create hidden iframe for printing
        const iframe = document.createElement("iframe")
        iframe.style.display = "none"
        document.body.appendChild(iframe)

        const doc = iframe.contentDocument || iframe.contentWindow?.document
        if (doc) {
            doc.write(printContent)
            doc.close()
            iframe.contentWindow?.print()
        }

        setTimeout(() => document.body.removeChild(iframe), 1000)

        if (mobileNumber && !isViewingPreviousBill) {
            const tempBill = {
                id: Date.now().toString(),
                billNo,
                customerName,
                mobileNumber,
                dateTime: currentDateTime,
                employee: currentEmployee,
                items: billItems,
                totalMRP,
                totalDiscount,
                finalAmount,
                payments: {
                    onlinePayment,
                    cardPayment,
                    creditPayment,
                    cashPayment: Math.max(0, finalAmount - onlinePayment - cardPayment - creditPayment),
                },
            }
            sendBillToWhatsApp(tempBill)
        }
    }, [
        isViewingPreviousBill,
        billItems,
        handleSave,
        savedBills,
        billNo,
        customerName,
        mobileNumber,
        currentDateTime,
        currentEmployee,
        totalMRP,
        totalDiscount,
        finalAmount,
        onlinePayment,
        cardPayment,
        creditPayment,
        changeToReturn,
        formatDate,
        sendBillToWhatsApp,
    ])

    // Fixed keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "F1") {
                e.preventDefault()
                if (billItems.length > 0 && !isViewingPreviousBill) {
                    handleSave()
                }
            } else if (e.key === "F2") {
                e.preventDefault()
                if (billItems.length > 0) {
                    handlePrint()
                }
            }
        }

        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [billItems, isViewingPreviousBill, handleSave, handlePrint])

    // Update cart prices when pricing mode changes
    useEffect(() => {
        setBillItems((prevItems) =>
            prevItems.map((item) => {
                const product = productDatabase[item.barcode]
                if (product) {
                    const newPrice = pricingMode === "retail" ? product.retailPrice : product.wholesalePrice
                    const newDiscount = product.mrp - newPrice
                    return {
                        ...item,
                        discount: newDiscount,
                        pricePerUnit: newPrice,
                        total: newPrice * item.quantity,
                    }
                }
                return item
            }),
        )
    }, [pricingMode])

    // Filter bills based on search term
    const filteredBills = savedBills
        .filter(
            (bill) =>
                (bill.billNo || bill.bill_no)?.toString().includes(billSearchTerm) ||
                (bill.customerName || bill.customer_name || "").toLowerCase().includes(billSearchTerm.toLowerCase()) ||
                (bill.mobileNumber || bill.mobile_number || "").includes(billSearchTerm) ||
                (bill.finalAmount || bill.final_amount)?.toString().includes(billSearchTerm),
        )
        .sort((a, b) => (b.billNo || b.bill_no) - (a.billNo || a.bill_no))

    // Filter products for barcode printing based on search term (including barcode)
    const filteredProducts = Object.entries(productDatabase).filter(
        ([code, product]) =>
            code.includes(barcodeSearchTerm) ||
            product.name.toLowerCase().includes(barcodeSearchTerm.toLowerCase()) ||
            product.nameMarathi.includes(barcodeSearchTerm),
    )

    const dailyTotals = calculateDailyTotals()

    // Prevent scroll on number inputs
    const handleNumberInputWheel = (e) => {
        e.preventDefault()
        e.stopPropagation()
        e.currentTarget.blur()
    }

    const preventWheelOnNumberInputs = useCallback((e) => {
        const target = e.target

        if (
            target &&
            target.tagName === "INPUT" &&
            target.type === "number"
        ) {
            e.preventDefault()
            e.stopPropagation()
        }
    }, [])

    useEffect(() => {
        document.addEventListener("wheel", preventWheelOnNumberInputs, { passive: false })
        return () => {
            document.removeEventListener("wheel", preventWheelOnNumberInputs)
        }
    }, [preventWheelOnNumberInputs])

    // Show admin interface if logged in
    if (showAdminInterface) {
        return <AdminInterface onLogout={() => setShowAdminInterface(false)} savedBills={savedBills} />
    }

    // Barcode Printing Interface
    if (mode === "barcode") {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="w-full px-6 py-6">
                    <div className="flex items-center justify-between mb-6">
                        <Button
                            variant="outline"
                            onClick={() => navigate('/mamta/pos')}
                            className="rounded-lg border-2 border-black hover:bg-gray-100"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to POS
                        </Button>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-yellow-500 bg-clip-text text-transparent">
                            Print Product Barcodes
                        </h1>
                        <div className="flex items-center gap-2">
                            <Button
                                onClick={refreshProducts}
                                variant="outline"
                                className="rounded-lg border-2 border-gray-300 bg-transparent"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                            <Button onClick={printBarcodes} className="rounded-lg" disabled={selectedProducts.size === 0}>
                                <Printer className="h-4 w-4 mr-2" />
                                Print Selected ({selectedProducts.size})
                            </Button>
                        </div>
                    </div>

                    <Card className="border-2 border-black shadow-lg">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Select Products for Barcode Printing</CardTitle>
                                <div className="flex items-center gap-2">
                                    <Search className="h-4 w-4" />
                                    <Input
                                        placeholder="Search products or barcode..."
                                        value={barcodeSearchTerm}
                                        onChange={(e) => setBarcodeSearchTerm(e.target.value)}
                                        className="w-80 rounded-lg border-2 border-gray-300"
                                    />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredProducts.map(([code, product]) => (
                                    <div
                                        key={code}
                                        className={`border-2 rounded-lg p-4 transition-all ${selectedProducts.has(code)
                                            ? "border-blue-500 bg-blue-50"
                                            : "border-gray-300 hover:border-gray-400"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedProducts.has(code)}
                                                onChange={() => {
                                                    const newSelected = new Set(selectedProducts)
                                                    if (newSelected.has(code)) {
                                                        newSelected.delete(code)
                                                        const newQuantities = { ...productQuantities }
                                                        delete newQuantities[code]
                                                        setProductQuantities(newQuantities)
                                                    } else {
                                                        newSelected.add(code)
                                                        setProductQuantities((prev) => ({ ...prev, [code]: 1 }))
                                                    }
                                                    setSelectedProducts(newSelected)
                                                }}
                                                className="w-4 h-4"
                                            />
                                            <QrCode className="h-5 w-5 text-gray-500" />
                                        </div>
                                        <div className="font-medium text-sm mb-1">{product.nameMarathi}</div>
                                        <div className="text-xs text-gray-400 mb-2">Barcode: {code}</div>
                                        <div className="text-sm font-semibold text-green-600 mb-2">MRP: ₹{product.mrp}</div>
                                        <div className="text-sm font-semibold text-blue-600 mb-3">Price: ₹{product.retailPrice}</div>

                                        {selectedProducts.has(code) && (
                                            <div className="mt-3">
                                                <Label htmlFor={`qty-${code}`} className="text-xs">
                                                    Quantity:
                                                </Label>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => updateProductQuantity(code, (productQuantities[code] || 1) - 1)}
                                                        disabled={(productQuantities[code] || 1) <= 1}
                                                        className="h-8 w-8 p-0"
                                                    >
                                                        -
                                                    </Button>
                                                    <Input
                                                        id={`qty-${code}`}
                                                        type="number"
                                                        value={productQuantities[code] || 1}
                                                        onChange={(e) => updateProductQuantity(code, Number.parseInt(e.target.value) || 1)}
                                                        onWheel={handleNumberInputWheel}
                                                        min="1"
                                                        className="w-16 h-8 text-center rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                    />
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => updateProductQuantity(code, (productQuantities[code] || 1) + 1)}
                                                        className="h-8 w-8 p-0"
                                                    >
                                                        +
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        )
    }

    // Daily Sales Interface
    if (mode === "dailysales") {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="w-full px-6 py-6">
                    <div className="flex items-center justify-between mb-6">
                        <Button
                            variant="outline"
                            onClick={() => navigate('/mamta/pos')}
                            className="rounded-lg border-2 border-black hover:bg-gray-100"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to POS
                        </Button>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-yellow-500 bg-clip-text text-transparent">
                            Daily Sales Report
                        </h1>
                        <div></div>
                    </div>

                    {/* Sales Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <Card className="border-2 border-black shadow-lg">
                            <CardContent className="p-6">
                                <div className="text-2xl font-bold text-green-600">₹{Math.round(dailyTotals.totalSales)}</div>
                                <p className="text-gray-600">Total Sales</p>
                            </CardContent>
                        </Card>
                        <Card className="border-2 border-black shadow-lg">
                            <CardContent className="p-6">
                                <div className="text-2xl font-bold text-blue-600">{dailyTotals.totalTransactions}</div>
                                <p className="text-gray-600">Total Transactions</p>
                            </CardContent>
                        </Card>
                        <Card className="border-2 border-black shadow-lg">
                            <CardContent className="p-6">
                                <div className="text-2xl font-bold text-orange-600">₹{Math.round(dailyTotals.cashSales)}</div>
                                <p className="text-gray-600">Cash Sales</p>
                            </CardContent>
                        </Card>
                        <Card className="border-2 border-black shadow-lg">
                            <CardContent className="p-6">
                                <div className="text-2xl font-bold text-purple-600">₹{Math.round(dailyTotals.onlineSales)}</div>
                                <p className="text-gray-600">Online Sales</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sales Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle>Sales Details</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span>Cash:</span>
                                        <span className="font-semibold text-orange-600">₹{Math.round(dailyTotals.cashSales)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Online:</span>
                                        <span className="font-semibold text-purple-600">₹{Math.round(dailyTotals.onlineSales)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Card:</span>
                                        <span className="font-semibold text-blue-600">₹{Math.round(dailyTotals.cardSales)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Credit:</span>
                                        <span className="font-semibold text-red-600">₹{Math.round(dailyTotals.creditSales)}</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total Sales:</span>
                                        <span className="text-green-600">₹{Math.round(dailyTotals.totalSales)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle>Quick Stats</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span>Average Bill:</span>
                                        <span className="font-semibold">
                                            ₹
                                            {dailyTotals.totalTransactions > 0
                                                ? Math.round(dailyTotals.totalSales / dailyTotals.totalTransactions)
                                                : 0}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Date Range:</span>
                                        <span className="font-semibold">{formatDate(new Date())}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Time Period:</span>
                                        <span className="font-semibold">12:00 AM - 11:59 PM</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Total Bills:</span>
                                        <span className="font-semibold">{dailyTotals.totalTransactions}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Bills Table */}
                    <Card className="border-2 border-black shadow-lg">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>All Bills</CardTitle>
                                <div className="flex items-center gap-2">
                                    <Search className="h-4 w-4" />
                                    <Input
                                        placeholder="Search by bill no, customer, mobile, or amount"
                                        value={billSearchTerm}
                                        onChange={(e) => setBillSearchTerm(e.target.value)}
                                        className="w-80 rounded-lg border-2 border-gray-300"
                                    />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Bill No</TableHead>
                                            <TableHead>Customer</TableHead>
                                            <TableHead>Mobile</TableHead>
                                            <TableHead>Date & Time</TableHead>
                                            <TableHead>Employee</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredBills.map((bill) => (
                                            <TableRow key={bill.id}>
                                                <TableCell className="font-medium">{bill.billNo || bill.bill_no}</TableCell>
                                                <TableCell>{bill.customerName || bill.customer_name || "Walk-in Customer"}</TableCell>
                                                <TableCell>{bill.mobileNumber || bill.mobile_number || "-"}</TableCell>
                                                <TableCell>
                                                    {formatDate(bill.dateTime || bill.created_at)} {(bill.dateTime || bill.created_at) ? new Date(bill.dateTime || bill.created_at).toLocaleTimeString() : "-"}
                                                </TableCell>
                                                <TableCell>{bill.employee || bill.employee_name || bill.employee_username || "-"}</TableCell>
                                                <TableCell className="font-semibold">₹{bill.finalAmount || bill.final_amount || 0}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {(whatsappSentBills.has(bill.id) || bill.whatsapp_sent === 1) ? (
                                                            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                                    <path
                                                                        fillRule="evenodd"
                                                                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                                        clipRule="evenodd"
                                                                    />
                                                                </svg>
                                                            </div>
                                                        ) : (
                                                            (bill.mobileNumber || bill.mobile_number) && (
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => sendBillToWhatsApp(bill)}
                                                                    className="rounded-lg border-2 border-gray-300"
                                                                >
                                                                    Send Message
                                                                </Button>
                                                            )
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
            <div className="w-full">
                {/* Error Message */}
                {errorMessage && (
                    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50">
                        {errorMessage}
                    </div>
                )}

                {/* New Bill Confirmation Dialog */}
                {showNewBillConfirm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg w-80 border-2 border-black">
                            <h3 className="font-semibold text-lg mb-4">Start a new bill?</h3>
                            <div className="flex gap-3 justify-end">
                                <Button variant="outline" onClick={() => setShowNewBillConfirm(false)} className="rounded-lg">
                                    Cancel
                                </Button>
                                <Button onClick={startNewBill} className="rounded-lg">
                                    OK
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="flex items-center justify-between mb-8 px-6 pt-6">
                    {/* Left - Daily Sales & Barcode Printing */}
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate('/mamta/pos/dailysales')}
                            className="rounded-lg border-2 border-black hover:bg-gray-100"
                        >
                            <TrendingUp className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate('/mamta/pos/barcode')}
                            className="rounded-lg border-2 border-black hover:bg-gray-100"
                        >
                            <QrCode className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={refreshProducts}
                            className="rounded-lg border-2 border-black hover:bg-gray-100 bg-transparent"
                        >
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Center - Logo and Store Name */}
                    <div className="flex items-center gap-4">
                        <div className="w-24 h-24 bg-gradient-to-br from-yellow-500 via-yellow-600 to-yellow-700 rounded-full flex items-center justify-center shadow-2xl border-4 border-yellow-300 relative">
                            <Store className="text-white w-12 h-12 drop-shadow-lg" />
                            <div className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-white opacity-20"></div>
                        </div>
                        <div className="text-center">
                            <h1 className="text-6xl font-bold bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-400 bg-clip-text text-transparent drop-shadow-lg">
                                MAMTA STORE
                            </h1>
                            <p className="text-gray-600 text-sm tracking-wider font-medium">GROCERY SHOP</p>
                            <div className="w-full h-1 bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full mt-1"></div>
                        </div>
                    </div>

                    {/* Right - Admin Controls */}
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-sm text-gray-600">Current Employee</p>
                            <p className="font-semibold text-blue-600">{currentEmployee}</p>
                        </div>

                        {/* Change Employee Button */}
                        <div className="relative">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowEmployeeChange(!showEmployeeChange)}
                                className="rounded-lg border-2 border-black hover:bg-gray-100"
                            >
                                <UserCheck className="h-4 w-4" />
                            </Button>

                            {showEmployeeChange && (
                                <div className="absolute right-0 top-full mt-2 w-80 bg-white border-2 border-black rounded-lg shadow-lg z-20 p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-semibold">Change Employee</h3>
                                        <Button variant="ghost" size="sm" onClick={() => setShowEmployeeChange(false)}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <Label>Select Employee</Label>
                                            <div className="space-y-2 mt-2">
                                                {employees.map((employee) => (
                                                    <Button
                                                        key={employee.id}
                                                        variant={selectedEmployee === employee.username ? "default" : "ghost"}
                                                        size="sm"
                                                        onClick={() => setSelectedEmployee(employee.username)}
                                                        className="w-full justify-start rounded-lg"
                                                    >
                                                        <User className="h-4 w-4 mr-2" />
                                                        {employee.username}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                        {selectedEmployee && (
                                            <div>
                                                <Label htmlFor="employeePassword">Employee Password</Label>
                                                <Input
                                                    id="employeePassword"
                                                    type="password"
                                                    value={employeePassword}
                                                    onChange={(e) => setEmployeePassword(e.target.value)}
                                                    placeholder="Enter employee password"
                                                    className="rounded-lg border-2 border-gray-300"
                                                />
                                            </div>
                                        )}
                                        {employeeChangeError && <div className="text-red-600 text-sm mt-1">{employeeChangeError}</div>}
                                        <Button
                                            onClick={handleEmployeeChange}
                                            className="w-full rounded-lg"
                                            disabled={!selectedEmployee || !employeePassword}
                                        >
                                            <UserCheck className="h-4 w-4 mr-2" />
                                            Change Employee
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Admin Login Button - Only visible for admin role */}
                        {userRole === "admin" && (
                            <div className="relative">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowAdminLogin(!showAdminLogin)}
                                    className="rounded-lg border-2 border-black hover:bg-gray-100"
                                >
                                    <Settings className="h-4 w-4" />
                                </Button>

                                {showAdminLogin && (
                                    <div className="absolute right-0 top-full mt-2 w-80 bg-white border-2 border-black rounded-lg shadow-lg z-20 p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-semibold">Admin Login</h3>
                                            <Button variant="ghost" size="sm" onClick={() => setShowAdminLogin(false)}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <div className="space-y-3">
                                            <div>
                                                <Label htmlFor="adminUsername">Username</Label>
                                                <Input
                                                    id="adminUsername"
                                                    value={adminUsername}
                                                    onChange={(e) => setAdminUsername(e.target.value)}
                                                    placeholder="Enter username"
                                                    className="rounded-lg border-2 border-gray-300"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="adminPassword">Password</Label>
                                                <Input
                                                    id="adminPassword"
                                                    type="password"
                                                    value={adminPassword}
                                                    onChange={(e) => setAdminPassword(e.target.value)}
                                                    placeholder="Enter password"
                                                    className="rounded-lg border-2 border-gray-300"
                                                />
                                            </div>
                                            {adminLoginError && <div className="text-red-600 text-sm mt-1">{adminLoginError}</div>}
                                            <Button onClick={handleAdminLogin} className="w-full rounded-lg">
                                                <LogIn className="h-4 w-4 mr-2" />
                                                Login
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={() => {
                                                    setShowAdminLogin(false)
                                                    setShowPasswordReset(true)
                                                    setResetType("admin")
                                                    setResetEmail("") // Clear previous email
                                                    setResetStage("email") // Reset stage
                                                    setEnteredOTP(["", "", "", "", "", ""]) // Clear OTP inputs
                                                    setResetPassword("") // Clear password fields
                                                    setResetConfirmPassword("")
                                                    setResetError("")
                                                }}
                                                className="w-full rounded-lg border-2 border-gray-300"
                                            >
                                                <Mail className="h-4 w-4 mr-2" />
                                                Forgot Password?
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Password Reset Modal */}
                {showPasswordReset && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg w-96 border-2 border-black">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold">
                                    {resetType === "admin" ? "Admin Password Reset" : "Employee Password Reset"}
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        setShowPasswordReset(false)
                                        setResetStage("email")
                                        setResetEmail("")
                                        setResetError("")
                                        setEnteredOTP(["", "", "", "", "", ""])
                                        setResetPassword("")
                                        setResetConfirmPassword("")
                                        setShowResetPassword(false)
                                        setShowResetConfirmPassword(false)
                                        setSelectedEmployee("") // Reset for employee flow
                                    }}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            {/* Admin Forgot Password Flow */}
                            {resetType === "admin" ? (
                                <div className="space-y-4">
                                    {resetStage === "email" && (
                                        <div>
                                            <Label htmlFor="resetEmail">Admin Email</Label>
                                            <Input
                                                id="resetEmail"
                                                type="email"
                                                value={resetEmail}
                                                onChange={(e) => setResetEmail(e.target.value)}
                                                placeholder="admin@mamta.com"
                                                className="rounded-lg border-2 border-gray-300 mt-2"
                                            />
                                            {resetError && <div className="text-red-600 text-sm mt-2">{resetError}</div>}
                                            <Button onClick={handleAdminEmailSubmit} className="w-full rounded-lg mt-4">
                                                <Mail className="h-4 w-4 mr-2" />
                                                Send OTP
                                            </Button>
                                        </div>
                                    )}

                                    {resetStage === "otp" && (
                                        <div>
                                            <p className="text-sm text-gray-600 mb-4">Enter the 6-digit code sent to your email</p>
                                            <div className="flex gap-2 justify-center mb-4">
                                                {[0, 1, 2, 3, 4, 5].map((index) => (
                                                    <Input
                                                        key={index}
                                                        id={`otp-${index}`}
                                                        type="text"
                                                        inputMode="numeric"
                                                        maxLength="1"
                                                        value={enteredOTP[index]}
                                                        onChange={(e) => handleOTPChange(index, e.target.value)}
                                                        onKeyDown={(e) => handleOTPKeyDown(index, e)}
                                                        className="w-12 h-12 text-center text-lg font-semibold border-2 border-gray-300 rounded-lg"
                                                    />
                                                ))}
                                            </div>
                                            {resetError && <div className="text-red-600 text-sm mb-4 text-center">{resetError}</div>}
                                            <Button onClick={handleVerifyOTP} className="w-full rounded-lg mb-2">
                                                Verify OTP
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={handleResendOTP}
                                                className="w-full rounded-lg border-2 border-gray-300"
                                            >
                                                Resend OTP
                                            </Button>
                                        </div>
                                    )}

                                    {resetStage === "password" && (
                                        <div>
                                            <div className="mb-4">
                                                <Label htmlFor="resetPassword">New Password</Label>
                                                <div className="relative mt-2">
                                                    <Input
                                                        id="resetPassword"
                                                        type={showResetPassword ? "text" : "password"}
                                                        value={resetPassword}
                                                        onChange={(e) => setResetPassword(e.target.value)}
                                                        placeholder="Enter new password"
                                                        className="rounded-lg border-2 border-gray-300 pr-10"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                                        onClick={() => setShowResetPassword(!showResetPassword)}
                                                    >
                                                        {showResetPassword ? (
                                                            <EyeOff className="h-4 w-4 text-gray-400" />
                                                        ) : (
                                                            <Eye className="h-4 w-4 text-gray-400" />
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <Label htmlFor="resetConfirmPassword">Confirm Password</Label>
                                                <div className="relative mt-2">
                                                    <Input
                                                        id="resetConfirmPassword"
                                                        type={showResetConfirmPassword ? "text" : "password"}
                                                        value={resetConfirmPassword}
                                                        onChange={(e) => setResetConfirmPassword(e.target.value)}
                                                        placeholder="Confirm password"
                                                        className="rounded-lg border-2 border-gray-300 pr-10"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                                        onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                                                    >
                                                        {showResetConfirmPassword ? (
                                                            <EyeOff className="h-4 w-4 text-gray-400" />
                                                        ) : (
                                                            <Eye className="h-4 w-4 text-gray-400" />
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>

                                            {resetError && <div className="text-red-600 text-sm mb-4">{resetError}</div>}
                                            <Button onClick={handleUpdateAdminPassword} className="w-full rounded-lg">
                                                <Lock className="h-4 w-4 mr-2" />
                                                Update Password
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                // Employee Password Reset (No OTP)
                                <div className="space-y-4">
                                    <div>
                                        <Label className="text-base font-semibold">Employee Name</Label>
                                        <select
                                            value={selectedEmployee}
                                            onChange={(e) => setSelectedEmployee(e.target.value)}
                                            className="w-full mt-2 px-3 py-2 border-2 border-gray-300 rounded-lg"
                                        >
                                            <option value="">Select an employee</option>
                                            {Object.keys(employees).map((emp) => (
                                                <option key={emp} value={emp}>
                                                    {emp}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <Label htmlFor="empNewPassword">New Password</Label>
                                        <div className="relative mt-2">
                                            <Input
                                                id="empNewPassword"
                                                type={showResetPassword ? "text" : "password"}
                                                value={resetPassword}
                                                onChange={(e) => setResetPassword(e.target.value)}
                                                placeholder="Enter new password"
                                                className="rounded-lg border-2 border-gray-300 pr-10"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                                onClick={() => setShowResetPassword(!showResetPassword)}
                                            >
                                                {showResetPassword ? (
                                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                                ) : (
                                                    <Eye className="h-4 w-4 text-gray-400" />
                                                )}
                                            </Button>
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="empConfirmPassword">Confirm Password</Label>
                                        <div className="relative mt-2">
                                            <Input
                                                id="empConfirmPassword"
                                                type={showResetConfirmPassword ? "text" : "password"}
                                                value={resetConfirmPassword}
                                                onChange={(e) => setResetConfirmPassword(e.target.value)}
                                                placeholder="Confirm password"
                                                className="rounded-lg border-2 border-gray-300 pr-10"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                                onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                                            >
                                                {showResetConfirmPassword ? (
                                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                                ) : (
                                                    <Eye className="h-4 w-4 text-gray-400" />
                                                )}
                                            </Button>
                                        </div>
                                    </div>

                                    {resetError && <div className="text-red-600 text-sm">{resetError}</div>}
                                    <Button
                                        onClick={() => {
                                            if (!selectedEmployee) {
                                                setResetError("Please select an employee")
                                                return
                                            }
                                            if (!resetPassword || !resetConfirmPassword) {
                                                setResetError("Please fill in all fields")
                                                return
                                            }
                                            if (resetPassword.length < 6) {
                                                setResetError("Password must be at least 6 characters")
                                                return
                                            }
                                            if (resetPassword !== resetConfirmPassword) {
                                                setResetError("Passwords do not match")
                                                return
                                            }

                                            // Update employee password
                                            setEmployees({
                                                ...employees,
                                                [selectedEmployee]: {
                                                    ...employees[selectedEmployee],
                                                    password: resetPassword,
                                                },
                                            })

                                            // Success message
                                            const successDiv = document.createElement("div")
                                            successDiv.innerHTML = `
                        <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
                          Password updated successfully!
                        </div>
                      `
                                            document.body.appendChild(successDiv)
                                            setTimeout(() => document.body.removeChild(successDiv), 2000)

                                            // Reset
                                            setShowPasswordReset(false)
                                            setSelectedEmployee("")
                                            setResetPassword("")
                                            setResetConfirmPassword("")
                                            setResetError("")
                                        }}
                                        className="w-full rounded-lg"
                                    >
                                        <Lock className="h-4 w-4 mr-2" />
                                        Update Password
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 px-6 pb-6">
                    {/* Left Section - Customer Details & Barcode - Now spans 3 columns for wider Bill Items */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Customer Details */}
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ShoppingCart className="h-5 w-5" />
                                    Customer Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {/* First Row: Customer Name, Mobile Number, Bill No */}
                                <div className="grid grid-cols-3 gap-4 mb-4">
                                    <div>
                                        <Label htmlFor="customerName">Customer Name</Label>
                                        <Input
                                            id="customerName"
                                            value={customerName}
                                            onChange={(e) => setCustomerName(e.target.value)}
                                            placeholder="Enter customer name"
                                            className="rounded-lg border-2 border-gray-300"
                                            disabled={isViewingPreviousBill}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="mobileNumber">Mobile Number</Label>
                                        <Input
                                            id="mobileNumber"
                                            value={mobileNumber}
                                            onChange={(e) => setMobileNumber(e.target.value)}
                                            placeholder="Enter mobile number"
                                            className="rounded-lg border-2 border-gray-300"
                                            disabled={isViewingPreviousBill}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="billNo">Bill No.</Label>
                                        <Input
                                            id="billNo"
                                            value={billNo}
                                            readOnly
                                            className="bg-gray-100 rounded-lg border-2 border-gray-300"
                                        />
                                    </div>
                                </div>

                                {/* Second Row: Pricing Mode, Date, Time */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <Label className="text-base font-medium">Pricing Mode</Label>
                                        <div className="flex gap-4 mt-2">
                                            <div className="flex items-center space-x-2">
                                                <input
                                                    type="radio"
                                                    id="retail"
                                                    name="pricingMode"
                                                    value="retail"
                                                    checked={pricingMode === "retail"}
                                                    onChange={(e) => setPricingMode(e.target.value)}
                                                    className="w-4 h-4 text-blue-600"
                                                    disabled={isViewingPreviousBill}
                                                />
                                                <Label htmlFor="retail" className="cursor-pointer text-sm">
                                                    Retail
                                                </Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <input
                                                    type="radio"
                                                    id="wholesale"
                                                    name="pricingMode"
                                                    value="wholesale"
                                                    checked={pricingMode === "wholesale"}
                                                    onChange={(e) => setPricingMode(e.target.value)}
                                                    className="w-4 h-4 text-blue-600"
                                                    disabled={isViewingPreviousBill}
                                                />
                                                <Label htmlFor="wholesale" className="cursor-pointer text-sm">
                                                    Wholesale
                                                </Label>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            Date
                                        </Label>
                                        <div className="text-sm bg-gray-100 p-2 rounded-lg mt-2 border-2 border-gray-300">
                                            {formatDate(currentDateTime)}
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            Time
                                        </Label>
                                        <div className="text-sm bg-gray-100 p-2 rounded-lg mt-2 border-2 border-gray-300">
                                            {currentDateTime.toLocaleTimeString()}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Product Scanner */}
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Scan className="h-5 w-5" />
                                    Product Scanner
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="relative">
                                    <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
                                        <div className="flex-1 relative">
                                            <Input
                                                value={barcode}
                                                onChange={(e) => handleSearchChange(e.target.value)}
                                                onKeyDown={handleSearchKeyDown}
                                                onFocus={() => barcode.length > 0 && setShowSuggestions(searchSuggestions.length > 0)}
                                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                                placeholder="Scan barcode or search product"
                                                className="rounded-lg border-2 border-gray-300"
                                                disabled={isViewingPreviousBill}
                                            />

                                            {/* Search Suggestions */}
                                            {showSuggestions && (
                                                <div className="absolute top-full left-0 right-0 bg-white border-2 border-black rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                                                    {searchSuggestions.map(({ code, product }, index) => (
                                                        <div
                                                            key={code}
                                                            ref={(el) => (suggestionRefs.current[index] = el)}
                                                            className={`p-3 cursor-pointer border-b border-gray-100 last:border-b-0 ${index === selectedSuggestionIndex ? "bg-blue-50" : "hover:bg-gray-50"
                                                                }`}
                                                            onClick={() => selectSuggestion(code)}
                                                        >
                                                            <div className="flex justify-between items-center">
                                                                <div>
                                                                    <div className="font-medium text-sm">{product.name}</div>
                                                                    <div className="text-xs text-gray-500">{product.nameMarathi}</div>
                                                                    <div className="text-xs text-gray-400">Code: {code}</div>
                                                                    {product.freeItemText && product.freeItemText.trim() !== "" && (
                                                                        <div className="text-xs text-green-600 font-semibold">{product.freeItemText}</div>
                                                                    )}
                                                                </div>
                                                                <div className="text-right">
                                                                    <div className="font-semibold text-green-600">
                                                                        ₹{pricingMode === "retail" ? product.retailPrice : product.wholesalePrice}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">MRP: ₹{product.mrp}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </form>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Bill Table - Now with increased width and no horizontal scroll */}
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle>Bill Items</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="w-full">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-20">S.No</TableHead>
                                                <TableHead className="min-w-[300px]">Product Name</TableHead>
                                                <TableHead className="w-28">Free Item</TableHead>
                                                <TableHead className="w-24">Stock</TableHead>
                                                <TableHead className="w-28">MRP</TableHead>
                                                <TableHead className="w-28">Discount</TableHead>
                                                <TableHead className="w-28">Price</TableHead>
                                                <TableHead className="w-24">Qty</TableHead>
                                                <TableHead className="w-28">Total</TableHead>
                                                <TableHead className="w-24">Action</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {billItems.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>{item.serialNo}</TableCell>
                                                    <TableCell className="font-medium">{item.productName}</TableCell>
                                                    <TableCell className="text-center">
                                                        {item.freeItemText && item.freeItemText.trim() !== "" ? (
                                                            <span className="text-green-600 font-semibold text-xs">{item.freeItemText}</span>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-center font-medium">{item.stock}</TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            value={item.mrp}
                                                            onChange={(e) => updateMRP(item.id, Number.parseFloat(e.target.value) || 0)}
                                                            onWheel={handleNumberInputWheel}
                                                            className="w-24 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            min="0"
                                                            disabled={isViewingPreviousBill}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            value={item.discount}
                                                            onChange={(e) => updateDiscount(item.id, Number.parseFloat(e.target.value) || 0)}
                                                            onWheel={handleNumberInputWheel}
                                                            className="w-24 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            min="0"
                                                            max={item.mrp}
                                                            disabled={isViewingPreviousBill}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            value={item.pricePerUnit}
                                                            onChange={(e) => updatePrice(item.id, Number.parseFloat(e.target.value) || 0)}
                                                            onWheel={handleNumberInputWheel}
                                                            className="w-24 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            min="0"
                                                            max={item.mrp}
                                                            disabled={isViewingPreviousBill}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            value={item.quantity}
                                                            onChange={(e) => updateQuantity(item.id, Number.parseFloat(e.target.value) || 1)}
                                                            onWheel={handleNumberInputWheel}
                                                            className="w-16 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            min="0.01"
                                                            step="0.01"
                                                            disabled={isViewingPreviousBill}
                                                        />
                                                    </TableCell>
                                                    <TableCell className="font-semibold">₹{formatToTwoDecimals(item.total).toFixed(2)}</TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() => deleteItem(item.id)}
                                                            className="rounded-lg"
                                                            disabled={isViewingPreviousBill}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                                {billItems.length > 0 && (
                                    <div className="mt-4 flex justify-between items-center">
                                        <div className="text-lg font-bold">Total Quantity: {totalQuantity}</div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Bill Navigation Controls */}
                        <Card className="border-2 border-black shadow-lg">
                            <CardContent className="p-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={goToPreviousBill}
                                            disabled={billNo <= 1}
                                            className="rounded-lg border-2 border-gray-300 hover:bg-gray-100 bg-transparent"
                                        >
                                            <ArrowLeft className="h-4 w-4" />
                                        </Button>

                                        <div className="flex items-center gap-2">
                                            <span className="text-sm text-gray-600">Bill</span>
                                            <Input
                                                type="number"
                                                value={directBillNo}
                                                onChange={(e) => setDirectBillNo(e.target.value)}
                                                onKeyPress={(e) => {
                                                    if (e.key === "Enter") {
                                                        goToDirectBill()
                                                    }
                                                }}
                                                onWheel={handleNumberInputWheel}
                                                placeholder={billNo.toString()}
                                                className="w-16 h-8 text-center rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                min="1"
                                                max={getHighestBillNo()}
                                            />
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={goToDirectBill}
                                                disabled={!directBillNo}
                                                className="h-8 px-2"
                                            >
                                                Go
                                            </Button>
                                        </div>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={goToNextBill}
                                            disabled={billNo >= getHighestBillNo()}
                                            className="rounded-lg border-2 border-gray-300 hover:bg-gray-100"
                                        >
                                            <ArrowRight className="h-4 w-4" />
                                        </Button>

                                        <span className="text-sm text-gray-500">of {getHighestBillNo()}</span>
                                    </div>

                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => setShowNewBillConfirm(true)}
                                        className="rounded-lg"
                                    >
                                        New Bill
                                    </Button>
                                </div>

                                {isViewingPreviousBill && (
                                    <div className="mt-2 text-center">
                                        <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                            Viewing saved bill - Read only mode
                                        </span>
                                    </div>
                                )}

                                {isViewingPreviousBill && (
                                    <div className="mt-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                                        <h4 className="font-semibold text-blue-800 mb-3">Bill Summary (Historical)</h4>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="text-gray-600">Final Amount:</span>
                                                <span className="font-semibold ml-2">₹{finalAmount}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Online Payment:</span>
                                                <span className="font-semibold ml-2">₹{onlinePayment}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Card Payment:</span>
                                                <span className="font-semibold ml-2">₹{cardPayment}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Credit Payment:</span>
                                                <span className="font-semibold ml-2">₹{creditPayment}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Cash Given By Customer:</span>
                                                <span className="font-semibold ml-2">₹{customerGiven}</span>
                                            </div>
                                            {changeToReturn > 0 && (
                                                <div>
                                                    <span className="text-gray-600">Change Returned:</span>
                                                    <span className="font-semibold ml-2 text-green-600">₹{changeToReturn}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Section - Payment Summary - Now spans 1 column */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle>Bill Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-lg">
                                        <span>Total MRP:</span>
                                        <span>₹{formatToTwoDecimals(totalMRP).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-lg text-red-600">
                                        <span>Total Discount:</span>
                                        <span>-₹{formatToTwoDecimals(totalDiscount).toFixed(2)}</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between text-2xl font-bold text-green-600">
                                        <span>Final Amount:</span>
                                        <span>₹{Math.round(finalAmount)}</span>
                                    </div>
                                </div>

                                <Separator />

                                <div>
                                    <Label htmlFor="onlinePayment">Online Payment (GPay/PhonePe)</Label>
                                    <Input
                                        id="onlinePayment"
                                        type="number"
                                        value={onlinePayment || ""}
                                        onChange={(e) => setOnlinePayment(Number.parseFloat(e.target.value) || 0)}
                                        onWheel={handleNumberInputWheel}
                                        placeholder="0"
                                        className="rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        disabled={isViewingPreviousBill}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="cardPayment">Card Payment</Label>
                                    <Input
                                        id="cardPayment"
                                        type="number"
                                        value={cardPayment || ""}
                                        onChange={(e) => setCardPayment(Number.parseFloat(e.target.value) || 0)}
                                        onWheel={handleNumberInputWheel}
                                        placeholder="0"
                                        className="rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        disabled={isViewingPreviousBill}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="creditPayment">Credit Payment</Label>
                                    <Input
                                        id="creditPayment"
                                        type="number"
                                        value={creditPayment || ""}
                                        onChange={(e) => setCreditPayment(Number.parseFloat(e.target.value) || 0)}
                                        onWheel={handleNumberInputWheel}
                                        placeholder="0"
                                        className="rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        disabled={isViewingPreviousBill}
                                    />
                                </div>

                                <Separator />

                                {/* Payment Structure */}
                                <div className="space-y-3">
                                    <div className={`flex justify-between text-lg font-medium ${cashRequiredColor}`}>
                                        <span>Cash Required:</span>
                                        <span>₹{Math.round(effectiveCashRequired)}</span>
                                    </div>

                                    <div>
                                        <Label htmlFor="customerGiven">Cash Given By Customer</Label>
                                        <Input
                                            id="customerGiven"
                                            type="number"
                                            value={customerGiven || ""}
                                            onChange={(e) => setCustomerGiven(Number.parseFloat(e.target.value) || 0)}
                                            onWheel={handleNumberInputWheel}
                                            placeholder="0"
                                            className="rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            disabled={isViewingPreviousBill}
                                        />
                                    </div>

                                    {changeToReturn > 0 && (
                                        <div className="flex justify-between text-lg font-bold text-orange-600 bg-yellow-50 p-2 rounded-lg border-2 border-yellow-300">
                                            <span className="flex items-center gap-2">
                                                <Calculator className="h-4 w-4" />
                                                Change to Return:
                                            </span>
                                            <span>₹{Math.round(changeToReturn)}</span>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div className="space-y-3">
                                    <Button
                                        onClick={handleSave}
                                        className="w-full rounded-lg"
                                        disabled={billItems.length === 0 || isViewingPreviousBill}
                                    >
                                        <Save className="h-4 w-4 mr-2" />
                                        Save Bill (F1)
                                    </Button>

                                    <Button
                                        onClick={handlePrint}
                                        variant="outline"
                                        className="w-full rounded-lg border-2 border-gray-300 hover:bg-gray-100 bg-transparent"
                                        disabled={billItems.length === 0}
                                    >
                                        <Printer className="h-4 w-4 mr-2" />
                                        Print Bill (F2)
                                    </Button>
                                </div>

                                {mobileNumber && !isViewingPreviousBill && (
                                    <p className="text-xs text-gray-500 text-center">
                                        Bill message will be sent to WhatsApp after printing
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
    /* ---- EVERYTHING AFTER THIS (return JSX) STAYS EXACTLY SAME ---- */
}

