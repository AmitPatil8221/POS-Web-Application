import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    Plus,
    Settings,
    TrendingUp,
    Package,
    Key,
    Trash2,
    Save,
    X,
    ArrowLeft,
    Eye,
    EyeOff,
    Scan,
    User,
    Calendar,
    Clock,
    ArrowRight,
    RefreshCw,
    AlertTriangle,
    Box,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useProducts, useSales, usePurchases, useUsers } from "@/hooks/useApi";

export default function AdminInterface({ onLogout, savedBills = [] }) {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("products");
    const [searchTerm, setSearchTerm] = useState("");
    const [showSettings, setShowSettings] = useState(false);
    const [salesDateRange, setSalesDateRange] = useState("day");
    const [customStartDate, setCustomStartDate] = useState("");
    const [customEndDate, setCustomEndDate] = useState("");
    const [showSidePanel, setShowSidePanel] = useState(false);
    const [selectedProductView, setSelectedProductView] = useState(null);
    const [sidebarSearchTerm, setSidebarSearchTerm] = useState("");
    const [inventorySearchTerm, setInventorySearchTerm] = useState("");
    const [billSearchTerm, setBillSearchTerm] = useState("");
    const [productHistory, setProductHistory] = useState(null);
    const [showProductHistory, setShowProductHistory] = useState(false);

    // Settings states
    const [newUsername, setNewUsername] = useState("");
    const [currentUsername, setCurrentUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [verificationEmail, setVerificationEmail] = useState("");
    const [newEmployeeName, setNewEmployeeName] = useState("");
    const [newEmployeeRole, setNewEmployeeRole] = useState("cashier");
    const [newEmployeePassword, setNewEmployeePassword] = useState("");
    const [newEmployeeConfirmPassword, setNewEmployeeConfirmPassword] = useState("");
    const [newEmployeeEmail, setNewEmployeeEmail] = useState("");

    // Product management states
    const [scannedBarcode, setScannedBarcode] = useState("");
    const [showBarcodeNotFound, setShowBarcodeNotFound] = useState(false);
    const [showNewProductForm, setShowNewProductForm] = useState(false);
    const [newProductBarcode, setNewProductBarcode] = useState("");

    const [newProductData, setNewProductData] = useState({
        name: "",
        nameMarathi: "",
        barcode: "",
        stock: 0,
        mrp: 0,
        costPrice: 0,
        sellingPrice: 0,
        wholesalePrice: 0,
        freeItemText: "",
    });

    // Purchase form states
    const [purchaseForm, setPurchaseForm] = useState({
        supplierName: "",
        contactNo: "",
        gstNo: "",
        paymentDate: new Date().toISOString().split("T")[0],
        paymentTime: new Date().toTimeString().split(" ")[0],
        paymentMode: "Cash",
    });

    // Purchase bill navigation states
    const [purchaseBillNo, setPurchaseBillNo] = useState(1);
    const [isViewingPreviousPurchase, setIsViewingPreviousPurchase] = useState(false);
    const [savedPurchases, setSavedPurchases] = useState([]);

    // Barcode printing state
    const [selectedProducts, setSelectedProducts] = useState(new Set());
    const [barcodeSearchTerm, setBarcodeSearchTerm] = useState("");
    const [productQuantities, setProductQuantities] = useState({});
    const [modifiedProducts, setModifiedProducts] = useState(new Set());

    // Product details state
    const [foundProducts, setFoundProducts] = useState([]);
    const [barcodeSearchInput, setBarcodeSearchInput] = useState("");
    const [searchSuggestions, setSearchSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
    const suggestionRefs = useRef([]);
    const [directBillNo, setDirectBillNo] = useState("");

    // New Bill Confirmation
    const [showNewBillConfirm, setShowNewBillConfirm] = useState(false);

    const handleProductUpdate = (productId, field, value) => {
        setFoundProducts((prev) =>
            prev.map((product) => {
                if (product.id === productId) {
                    if (
                        ["stock", "mrp", "costPrice", "sellingPrice", "wholesalePrice", "freeItemText", "barcode"].includes(field)
                    ) {
                        setProducts((prevProducts) =>
                            prevProducts.map((p) => (p.id === productId ? { ...p, [field]: value } : p)),
                        );
                        setModifiedProducts(prev => new Set(prev).add(productId));
                    }
                    return { ...product, [field]: value };
                }
                return product;
            }),
        );
    };

    const handleSaveProduct = (productToSave) => {
        const existingProductIndex = products.findIndex((p) => p.id === productToSave.id);
        if (existingProductIndex !== -1) {
            const updatedProducts = [...products];
            updatedProducts[existingProductIndex] = productToSave;
            setProducts(updatedProducts);
        } else {
            setProducts([...products, productToSave]);
        }

        const successDiv = document.createElement("div");
        successDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
        Product saved successfully!
      </div>
    `;
        document.body.appendChild(successDiv);
        setTimeout(() => document.body.removeChild(successDiv), 2000);
    };

    // Fetch products and purchases from backend
    const { products, setProducts, loading: loadingProducts, getAllProducts, addProduct, updateProduct, updateStock, deleteProduct, getProductHistory } = useProducts();
    const { getPurchases, savePurchaseBill, updatePurchasePayment } = usePurchases();
    const { getBills } = useSales();
    const { users, getAllUsers, addUser, deleteUser, updateCredentials } = useUsers();

    // State for backend data
    const [employees, setEmployees] = useState([]);
    const [bills, setBills] = useState(savedBills || []);

    // Load data on component mount and set initial bill number
    useEffect(() => {
        getAllProducts().catch((err) => console.error('Failed to load products:', err))
        getPurchases().then((data) => {
            if (Array.isArray(data)) {
                setSavedPurchases(data)
                if (data.length > 0) {
                    const maxBillNo = Math.max(...data.map(bill => bill.bill_no || 0))
                    setPurchaseBillNo(maxBillNo + 1)
                }
            }
        }).catch((err) => console.error('Failed to load purchases:', err))
        if (getBills) {
            getBills().then((data) => {
                if (Array.isArray(data)) setBills(data)
            }).catch((err) => console.error('Failed to load bills:', err))
        }
        getAllUsers().then((data) => {
            if (Array.isArray(data)) setEmployees(data)
        }).catch((err) => console.error('Failed to load users:', err))
    }, [getAllProducts, getPurchases, getBills, getAllUsers]);

    const numberInputStyle = {
        appearance: "textfield",
        MozAppearance: "textfield",
        WebkitAppearance: "none",
    };

    const filteredSidebarProducts = products.filter(
        (product) =>
            product.name?.toLowerCase().includes(sidebarSearchTerm.toLowerCase()) ||
            product.nameMarathi?.includes(sidebarSearchTerm) ||
            product.barcode?.split(",").some((code) => code.trim().includes(sidebarSearchTerm)),
    );

    const outOfStockProducts = products.filter((product) => product.stock <= 0);
    const [outOfStockSuppliers, setOutOfStockSuppliers] = useState({});

    // Fetch supplier info for out of stock products
    useEffect(() => {
        const fetchSuppliers = async () => {
            if (outOfStockProducts.length > 0) {
                const suppliers = {};
                for (const product of outOfStockProducts) {
                    try {
                        const result = await getProductHistory(product.id);
                        console.log('Product history result for', product.id, ':', result);
                        if (result.data && result.data.supplierName) {
                            suppliers[product.id] = result.data.supplierName;
                        }
                    } catch (err) {
                        console.error('Failed to fetch supplier for product:', product.id, err);
                    }
                }
                console.log('Final suppliers:', suppliers);
                setOutOfStockSuppliers(suppliers);
            }
        };
        fetchSuppliers();
    }, [outOfStockProducts.length]);

    const refreshStock = async () => {
        try {
            await getAllProducts();
            showNotification('Stock refreshed successfully!');
        } catch (err) {
            showNotification('Failed to refresh stock', 'error');
        }
    };

    const calculateSalesData = () => {
        const now = new Date();
        let startDate;
        let endDate = now;

        switch (salesDateRange) {
            case "day":
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case "week":
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case "month":
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case "year":
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            case "custom":
                startDate = customStartDate ? new Date(customStartDate) : new Date();
                endDate = customEndDate ? new Date(customEndDate) : new Date();
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }

        const filteredBills = bills.filter((bill) => {
            const billDate = new Date(bill.dateTime || bill.created_at);
            return billDate >= startDate && billDate <= endDate;
        });

        const totalSales = filteredBills.reduce((sum, bill) => sum + Math.round(bill.finalAmount || bill.final_amount), 0);
        const totalTransactions = filteredBills.length;

        const cashSales = filteredBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            const cashAmount =
                Math.round(bill.finalAmount || bill.final_amount) -
                Math.round(payments.onlinePayment || bill.online_payment || 0) -
                Math.round(payments.cardPayment || bill.card_payment || 0) -
                Math.round(payments.creditPayment || bill.credit_payment || 0);
            return sum + Math.max(0, Math.round(cashAmount));
        }, 0);

        const onlineSales = filteredBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            return sum + Math.round(payments.onlinePayment || bill.online_payment || 0);
        }, 0);
        const cardSales = filteredBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            return sum + Math.round(payments.cardPayment || bill.card_payment || 0);
        }, 0);
        const creditSales = filteredBills.reduce((sum, bill) => {
            const payments = bill.payments || {};
            return sum + Math.round(payments.creditPayment || bill.credit_payment || 0);
        }, 0);

        return {
            totalSales,
            totalTransactions,
            cashSales,
            onlineSales,
            cardSales,
            creditSales,
            bills: filteredBills,
        }
    }

    const handleBarcodeSearch = () => {
        if (!barcodeSearchInput.trim()) {
            return // Do nothing if input is empty
        }

        // Find product by exact barcode, name, or Marathi name
        const existingProductInMainDb = products.find((product) => {
            const barcodes = product.barcode?.split(",").map((code) => code.trim()) || []
            return (
                barcodes.includes(barcodeSearchInput.trim()) ||
                product.name?.toLowerCase().includes(barcodeSearchInput.toLowerCase()) ||
                product.nameMarathi?.includes(barcodeSearchInput)
            )
        })

        if (existingProductInMainDb) {
            const existingProductInCurrentBill = foundProducts.find((p) => p.id === existingProductInMainDb.id)

            if (existingProductInCurrentBill) {
                setFoundProducts((prev) =>
                    prev.map((p) =>
                        p.id === existingProductInMainDb.id ? { ...p, purchaseQuantity: p.purchaseQuantity + 1 } : p,
                    ),
                )
            } else {
                const newPurchasedProduct = {
                    ...existingProductInMainDb,
                    purchaseQuantity: 1,
                }
                setFoundProducts((prev) => [...prev, newPurchasedProduct])
            }
        } else {
            setNewProductBarcode(barcodeSearchInput) // Pass the current input to the new product form
            setShowBarcodeNotFound(true)
        }
        setBarcodeSearchInput("") // Clear input after search
        setShowSuggestions(false) // Hide suggestions
        setSelectedSuggestionIndex(-1) // Reset selected index
    }

    const handleSearchInputChange = (value) => {
        setBarcodeSearchInput(value)
        setSelectedSuggestionIndex(-1) // Reset selected index on input change

        if (value.length > 0) {
            const suggestions = products
                .filter(
                    (product) =>
                        product.name?.toLowerCase().includes(value.toLowerCase()) ||
                        product.nameMarathi?.includes(value) ||
                        product.barcode?.split(",").some((code) => code.trim().includes(value)),
                )
                .slice(0, 5) // Limit to 5 suggestions
                .map((product) => ({ code: product.barcode?.split(",")[0] || '', product })) // Use first barcode as code for display

            setSearchSuggestions(suggestions)
            setShowSuggestions(suggestions.length > 0)
        } else {
            setShowSuggestions(false)
        }
    }

    const selectSuggestion = (product) => {
        const existingProductInCurrentBill = foundProducts.find((p) => p.id === product.id)

        if (existingProductInCurrentBill) {
            setFoundProducts((prev) =>
                prev.map((p) => (p.id === product.id ? { ...p, purchaseQuantity: p.purchaseQuantity + 1 } : p)),
            )
        } else {
            const newPurchasedProduct = {
                ...product,
                purchaseQuantity: 1,
            }
            setFoundProducts((prev) => [...prev, newPurchasedProduct])
        }
        setBarcodeSearchInput("")
        setShowSuggestions(false)
        setSelectedSuggestionIndex(-1)
    }

    const handleSearchKeyDown = (e) => {
        if (showSuggestions) {
            if (e.key === "ArrowDown") {
                e.preventDefault()
                const newIndex =
                    selectedSuggestionIndex < searchSuggestions.length - 1 ? selectedSuggestionIndex + 1 : selectedSuggestionIndex
                setSelectedSuggestionIndex(newIndex)
                if (suggestionRefs.current[newIndex]) {
                    suggestionRefs.current[newIndex]?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                }
            } else if (e.key === "ArrowUp") {
                e.preventDefault()
                const newIndex = selectedSuggestionIndex > 0 ? selectedSuggestionIndex - 1 : selectedSuggestionIndex
                setSelectedSuggestionIndex(newIndex)
                if (suggestionRefs.current[newIndex]) {
                    suggestionRefs.current[newIndex]?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                }
            } else if (e.key === "Enter") {
                e.preventDefault()
                if (selectedSuggestionIndex >= 0) {
                    selectSuggestion(searchSuggestions[selectedSuggestionIndex].product)
                } else {
                    handleBarcodeSearch() // If no suggestion selected, perform regular search
                }
            }
        } else if (e.key === "Enter") {
            e.preventDefault()
            handleBarcodeSearch()
        }
    }

    const handleCreateNewProduct = () => {
        setNewProductData({
            name: "",
            nameMarathi: "",
            barcode: "",
            stock: 0,
            mrp: 0,
            costPrice: 0,
            sellingPrice: 0,
            wholesalePrice: 0, // Added wholesalePrice
            freeItemText: "", // Change to string
        })
        setShowBarcodeNotFound(false)
        setShowNewProductForm(true)
    }

    const handleSaveNewProduct = async () => {
        try {
            const result = await addProduct({
                name: newProductData.name,
                nameMarathi: newProductData.nameMarathi,
                barcode: newProductData.barcode,
                stock: 0,
                mrp: newProductData.mrp,
                costPrice: newProductData.costPrice,
                sellingPrice: newProductData.sellingPrice,
                wholesalePrice: newProductData.wholesalePrice,
                freeItemText: newProductData.freeItemText
            });

            const newProduct = result.data;
            await getAllProducts();

            const newPurchasedProduct = {
                ...newProduct,
                purchaseQuantity: 1
            };
            setFoundProducts((prev) => [...prev, newPurchasedProduct]);

            setNewProductData({
                name: "",
                nameMarathi: "",
                barcode: "",
                stock: 0,
                mrp: 0,
                costPrice: 0,
                sellingPrice: 0,
                wholesalePrice: 0,
                freeItemText: ""
            });
            setShowNewProductForm(false);
            setNewProductBarcode("");
            showNotification('New product created and added successfully!');
        } catch (err) {
            showNotification('Failed to create product', 'error');
        }
    }

    const handleAddNewProduct = () => {
        const newProduct = {
            id: Date.now().toString(),
            name: newProductData.name,
            nameMarathi: newProductData.nameMarathi,
            freeItemName: "",
            barcode: newProductData.barcode,
            stock: newProductData.stock,
            mrp: newProductData.mrp,
            costPrice: newProductData.costPrice,
            sellingPrice: newProductData.sellingPrice,
            wholesalePrice: newProductData.wholesalePrice, // Added wholesalePrice
            dateAdded: new Date(),
            supplier: purchaseForm.supplierName,
            purchaseDate: new Date(purchaseForm.paymentDate),
            freeItemText: newProductData.freeItemText, // Add free item text
        }

        setProducts([...products, newProduct])
        setNewProductData({
            name: "",
            nameMarathi: "",
            barcode: "",
            stock: 0,
            mrp: 0,
            costPrice: 0,
            sellingPrice: 0,
            wholesalePrice: 0, // Added wholesalePrice
            freeItemText: "", // Change to string
        })
    }

    const handleDeleteProduct = async (id) => {
        console.log('Deleting product with ID:', id);
        try {
            const result = await deleteProduct(id);
            console.log('Delete result:', result);
            if (result.status === 'error') {
                showNotification(result.error || 'Failed to delete product', 'error');
                return;
            }
            await getAllProducts();
            showNotification('Product deleted successfully!');
        } catch (err) {
            console.error('Delete error:', err);
            showNotification('Failed to delete product', 'error');
        }
    }

    const handleUpdateAllStock = async () => {
        if (modifiedProducts.size === 0) {
            showNotification('No changes to update', 'warning');
            return;
        }
        try {
            const updatePromises = Array.from(modifiedProducts).map(productId => {
                const product = products.find(p => p.id === productId);
                return updateProduct(productId, {
                    barcode: product.barcode,
                    mrp: product.mrp,
                    costPrice: product.costPrice,
                    sellingPrice: product.sellingPrice,
                    wholesalePrice: product.wholesalePrice,
                    freeItemText: product.freeItemText
                });
            });
            await Promise.all(updatePromises);
            await getAllProducts();
            setModifiedProducts(new Set());
            showNotification('Products updated successfully!');
        } catch (err) {
            showNotification('Failed to update products', 'error');
        }
    }

    const handleViewProductHistory = async (productId) => {
        try {
            const result = await getProductHistory(productId);
            setProductHistory(result.data);
            setShowProductHistory(true);
        } catch (err) {
            showNotification('Failed to fetch product history', 'error');
        }
    }

    const showNotification = (message, type = 'success') => {
        const successDiv = document.createElement("div");
        const bgColor = type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#F59E0B';
        successDiv.innerHTML = `
            <div style="position: fixed; top: 20px; right: 20px; background: ${bgColor}; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
                ${message}
            </div>
        `;
        document.body.appendChild(successDiv);
        setTimeout(() => document.body.removeChild(successDiv), 2000);
    };

    const handleCredentialChange = async () => {
        if (!currentUsername || !newUsername || !newPassword || !verificationEmail) {
            showNotification('Please fill all fields', 'error');
            return;
        }
        try {
            await updateCredentials({
                currentUsername,
                newUsername,
                newPassword,
                email: verificationEmail
            });
            showNotification('Login credentials updated successfully!');
            setCurrentUsername("");
            setNewUsername("");
            setNewPassword("");
            setVerificationEmail("");
        } catch (err) {
            showNotification(err.response?.data?.error || 'Failed to update credentials', 'error');
        }
    }

    const handleAddEmployee = async () => {
        if (newEmployeeName && newEmployeeRole && newEmployeePassword && newEmployeeConfirmPassword) {
            if (newEmployeePassword !== newEmployeeConfirmPassword) {
                showNotification('Passwords do not match!', 'error');
                return;
            }
            try {
                await addUser({
                    username: newEmployeeName,
                    password: newEmployeePassword,
                    role: newEmployeeRole,
                    email: newEmployeeEmail || null
                });
                const updatedUsers = await getAllUsers();
                if (!Array.isArray(updatedUsers)) {
                    throw new Error('Failed to refresh users')
                }
                setEmployees(updatedUsers);
                setNewEmployeeName("");
                setNewEmployeeRole("cashier");
                setNewEmployeePassword("");
                setNewEmployeeConfirmPassword("");
                setNewEmployeeEmail("");
                showNotification('Employee added successfully!');
            } catch (err) {
                showNotification('Failed to add employee: ' + err.message, 'error');
            }
        }
    }

    const handleDeleteEmployee = async (id) => {
        try {
            await deleteUser(id);
            const updatedUsers = await getAllUsers();
            if (!Array.isArray(updatedUsers)) {
                throw new Error('Failed to refresh users')
            }
            setEmployees(updatedUsers);
            showNotification('Employee deleted successfully!');
        } catch (err) {
            showNotification('Failed to delete employee: ' + err.message, 'error');
        }
    }

    const salesData = calculateSalesData()

    const handleNewPurchaseBill = () => {
        setShowNewBillConfirm(true)
    }

    const confirmNewBill = () => {
        // Get the next available bill number based on the highest saved bill number
        const nextBillNo = getHighestBillNo() + 1
        setPurchaseBillNo(nextBillNo)
        setFoundProducts([])
        setPurchaseForm({
            supplierName: "",
            contactNo: "",
            gstNo: "",
            paymentDate: new Date().toISOString().split("T")[0],
            paymentTime: new Date().toTimeString().split(" ")[0],
            paymentMode: "Cash",
        })
        setIsViewingPreviousPurchase(false)
        setShowNewBillConfirm(false)
    }

    const totalPurchaseAmount = foundProducts.reduce((sum, item) => sum + item.costPrice * item.purchaseQuantity, 0)

    const handleSaveAllProducts = async () => {
        if (!foundProducts.length) {
            showNotification('No products to save', 'warning');
            return;
        }

        // Validate that no product will have negative stock after sale
        const stockValidation = foundProducts.every(p => {
            const currentProduct = products.find(prod => prod.id === p.id);
            return currentProduct && (currentProduct.stock + p.purchaseQuantity) >= 0;
        });

        if (!stockValidation) {
            showNotification('Cannot save: Some products would have negative stock', 'error');
            return;
        }

        try {
            // Update modified product barcodes before saving purchase bill
            if (modifiedProducts.size > 0) {
                const updatePromises = Array.from(modifiedProducts).map(productId => {
                    const product = products.find(p => p.id === productId);
                    return updateProduct(productId, {
                        barcode: product.barcode,
                        mrp: product.mrp,
                        costPrice: product.costPrice,
                        sellingPrice: product.sellingPrice,
                        wholesalePrice: product.wholesalePrice,
                        freeItemText: product.freeItemText
                    });
                });
                await Promise.all(updatePromises);
            }

            const items = foundProducts.map(p => ({
                productId: p.id,
                costPrice: p.costPrice || p.cost_price,
                quantity: p.purchaseQuantity
            }));

            await savePurchaseBill({
                billNo: purchaseBillNo,
                supplierName: purchaseForm.supplierName,
                contactNo: purchaseForm.contactNo,
                gstNo: purchaseForm.gstNo,
                paymentDate: purchaseForm.paymentDate,
                paymentTime: purchaseForm.paymentTime,
                paymentMode: purchaseForm.paymentMode,
                totalPurchaseAmount: totalPurchaseAmount,
                items
            });

            await getAllProducts();
            const updatedPurchases = await getPurchases();
            setSavedPurchases(updatedPurchases);

            setFoundProducts([]);
            setModifiedProducts(new Set());
            setPurchaseForm({
                supplierName: "",
                contactNo: "",
                gstNo: "",
                paymentDate: new Date().toISOString().split("T")[0],
                paymentTime: new Date().toTimeString().split(" ")[0],
                paymentMode: "Cash"
            });

            const nextBillNo = getHighestBillNo() + 1;
            setPurchaseBillNo(nextBillNo);
            setIsViewingPreviousPurchase(false);
            showNotification('Products saved and stock updated successfully!');
        } catch (err) {
            showNotification('Failed to save purchase bill', 'error');
        }
    }

    // Get highest bill number from saved purchases
    const getHighestBillNo = () => {
        if (savedPurchases.length === 0) return Math.max(1, purchaseBillNo)
        return Math.max(...savedPurchases.map((bill) => bill.bill_no || bill.billNo), purchaseBillNo)
    }

    // Load bill data when navigating
    const loadBillData = (billNo, purchasesData) => {
        const savedBill = purchasesData.find((bill) => (bill.bill_no || bill.billNo) === billNo)

        if (savedBill) {
            const savedDate = savedBill.payment_date || savedBill.paymentDate
            const formattedDate = savedDate ? (savedDate.includes('T') ? savedDate.split('T')[0] : savedDate) : ""

            setPurchaseForm({
                supplierName: savedBill.supplier_name || savedBill.supplierName || "",
                contactNo: savedBill.contact_no || savedBill.contactNo || "",
                gstNo: savedBill.gst_no || savedBill.gstNo || "",
                paymentDate: formattedDate,
                paymentTime: savedBill.payment_time || savedBill.paymentTime || new Date().toTimeString().split(" ")[0],
                paymentMode: savedBill.payment_mode || savedBill.paymentMode || "Cash"
            });

            const productsFromItems = (savedBill.items || []).map(item => ({
                id: item.product_id,
                name: item.name,
                nameMarathi: item.name_marathi,
                barcode: item.barcode,
                stock: item.stock,
                mrp: item.mrp,
                costPrice: item.cost_price,
                sellingPrice: item.selling_price,
                wholesalePrice: item.wholesale_price,
                freeItemText: item.free_item_text,
                purchaseQuantity: item.quantity
            }));

            setFoundProducts(productsFromItems);
            setIsViewingPreviousPurchase(true);
        } else {
            setPurchaseForm({
                supplierName: "",
                contactNo: "",
                gstNo: "",
                paymentDate: new Date().toISOString().split("T")[0],
                paymentTime: new Date().toTimeString().split(" ")[0],
                paymentMode: "Cash"
            });
            setFoundProducts([]);
            setIsViewingPreviousPurchase(false);
        }
    }

    // Navigation functions with validation
    const goToPreviousBill = async () => {
        if (purchaseBillNo > 1) {
            const targetBillNo = purchaseBillNo - 1
            setPurchaseBillNo(targetBillNo)
            const updatedPurchases = await getPurchases()
            setSavedPurchases(updatedPurchases)
            loadBillData(targetBillNo, updatedPurchases)
        }
    }

    const goToNextBill = async () => {
        const highestBillNo = getHighestBillNo()
        if (purchaseBillNo < highestBillNo) {
            const targetBillNo = purchaseBillNo + 1
            setPurchaseBillNo(targetBillNo)
            const updatedPurchases = await getPurchases()
            setSavedPurchases(updatedPurchases)
            loadBillData(targetBillNo, updatedPurchases)
        }
    }

    const goToDirectBill = async () => {
        const targetBillNo = Number.parseInt(directBillNo)
        if (!targetBillNo || targetBillNo < 1) {
            showNotification('Please enter a valid bill number', 'error')
            return
        }

        const updatedPurchases = await getPurchases()
        setSavedPurchases(updatedPurchases)
        const billExists = updatedPurchases.find(bill => (bill.bill_no || bill.billNo) === targetBillNo)

        if (billExists) {
            setPurchaseBillNo(targetBillNo)
            loadBillData(targetBillNo, updatedPurchases)
            setDirectBillNo("")
        } else {
            showNotification(`Bill number ${targetBillNo} not found`, 'error')
        }
    }

    const handleUpdatePaymentInfo = async () => {
        if (!purchaseForm.paymentDate || purchaseForm.paymentDate === '' || purchaseForm.paymentDate.trim() === '') {
            showNotification('Payment Date not Mentioned', 'error')
            return
        }
        const savedBill = savedPurchases.find((bill) => (bill.bill_no || bill.billNo) === purchaseBillNo)
        if (!savedBill) return
        try {
            await updatePurchasePayment(savedBill.id, {
                paymentDate: purchaseForm.paymentDate,
                paymentTime: purchaseForm.paymentTime,
                paymentMode: purchaseForm.paymentMode
            })
            const updatedPurchases = await getPurchases()
            setSavedPurchases(updatedPurchases)
            showNotification('Payment information updated successfully!')
        } catch (err) {
            showNotification('Failed to update payment information', 'error')
        }
    }
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 px-8 py-6">
            <div className="w-full">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            onClick={() => navigate('/mamta/pos')}
                            className="rounded-lg border-2 border-black hover:bg-gray-100 bg-transparent"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to POS
                        </Button>
                    </div>

                    {/* Center - Logo and Title */}
                    <div className="flex flex-col items-center">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 via-yellow-600 to-yellow-700 rounded-full flex items-center justify-center shadow-lg border-2 border-yellow-300">
                                <img src="/images/check.png" alt="MAMTA Store" className="w-10 h-10" />
                            </div>
                            <div className="text-center">
                                <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-600 to-yellow-500 bg-clip-text text-transparent">
                                    MAMTA STORE
                                </h1>
                                <p className="text-gray-600 text-sm tracking-wider font-medium">ADMIN DASHBOARD</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Products Database Button */}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setActiveTab("inventory")}
                            className="rounded-lg border-2 border-black hover:bg-gray-100"
                        >
                            <Package className="h-4 w-4" />
                        </Button>
                        {/* Settings Button */}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowSettings(true)}
                            className="rounded-lg border-2 border-black hover:bg-gray-100"
                        >
                            <Settings className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Full Width Navigation Row */}
                <div className="flex items-center justify-between w-full mb-6">
                    {/* Left Side - Navigation Tabs */}
                    <div className="flex gap-4">
                        <Button
                            variant={activeTab === "products" ? "default" : "outline"}
                            onClick={() => setActiveTab("products")}
                            className="rounded-lg"
                        >
                            <Package className="h-4 w-4 mr-2" />
                            Purchase Management
                        </Button>
                        <Button
                            variant={activeTab === "inventory" ? "default" : "outline"}
                            onClick={() => setActiveTab("inventory")}
                            className="rounded-lg"
                        >
                            <Box className="h-4 w-4 mr-2" />
                            Inventory
                        </Button>
                        <Button
                            variant={activeTab === "sales" ? "default" : "outline"}
                            onClick={() => setActiveTab("sales")}
                            className="rounded-lg"
                        >
                            <TrendingUp className="h-4 w-4 mr-2" />
                            Sales Report
                        </Button>
                        <Button
                            variant={activeTab === "outofstock" ? "default" : "outline"}
                            onClick={() => setActiveTab("outofstock")}
                            className="rounded-lg"
                        >
                            <AlertTriangle className="h-4 w-4 mr-2" />
                            Out of Stock
                        </Button>
                    </div>

                    {/* Right Side - Bill Navigation and New Bill */}
                    <div className="flex items-center gap-4">
                        {/* Bill Navigation Section */}
                        <div className="flex items-center gap-2 bg-white border-2 border-gray-300 rounded-lg p-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={goToPreviousBill}
                                disabled={purchaseBillNo <= 1}
                                className="rounded-lg border-2 border-gray-300 hover:bg-gray-100 bg-transparent h-8 w-8 p-0"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Button>

                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">Bill</span>
                                <Input
                                    type="number"
                                    value={directBillNo || ""}
                                    onChange={(e) => setDirectBillNo(e.target.value)}
                                    onKeyPress={(e) => {
                                        if (e.key === "Enter") {
                                            goToDirectBill()
                                        }
                                    }}
                                    placeholder={purchaseBillNo?.toString() || "1"}
                                    className="w-16 h-8 text-center rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    min="1"
                                    max={Math.max(purchaseBillNo || 1, getHighestBillNo()) || 1}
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
                                disabled={purchaseBillNo >= Math.max(purchaseBillNo || 1, getHighestBillNo())}
                                className="rounded-lg border-2 border-gray-300 hover:bg-gray-100 h-8 w-8 p-0"
                            >
                                <ArrowRight className="h-4 w-4" />
                            </Button>

                            <span className="text-sm text-gray-500 ml-2">of {Math.max(purchaseBillNo || 1, getHighestBillNo()) || 1}</span>
                        </div>

                        {/* New Bill Button */}
                        <Button variant="destructive" onClick={handleNewPurchaseBill} className="rounded-lg">
                            New Bill
                        </Button>
                    </div>
                </div>

                {/* Purchase Management Tab */}
                {activeTab === "products" && (
                    <div className="space-y-6">
                        {/* Purchase Information */}
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Purchase Information</CardTitle>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            onClick={refreshStock}
                                            variant="outline"
                                            size="sm"
                                            className="rounded-lg border-2 border-gray-300 bg-transparent"
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                        </Button>
                                        <Search className="h-4 w-4" />
                                        <Input
                                            placeholder="Search by supplier name or contact..."
                                            value={billSearchTerm}
                                            onChange={(e) => setBillSearchTerm(e.target.value)}
                                            className="w-80 rounded-lg border-2 border-gray-300"
                                        />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                    <div>
                                        <Label className="text-sm font-medium">Bill No</Label>
                                        <Input
                                            value={purchaseBillNo}
                                            readOnly
                                            className="mt-1 rounded-lg border-2 border-gray-300 bg-gray-100"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Supplier Name</Label>
                                        <Input
                                            value={purchaseForm.supplierName}
                                            onChange={(e) => setPurchaseForm({ ...purchaseForm, supplierName: e.target.value })}
                                            className="mt-1 rounded-lg border-2 border-gray-300"
                                            disabled={isViewingPreviousPurchase}
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Contact No</Label>
                                        <Input
                                            value={purchaseForm.contactNo}
                                            onChange={(e) => setPurchaseForm({ ...purchaseForm, contactNo: e.target.value })}
                                            className="mt-1 rounded-lg border-2 border-gray-300"
                                            disabled={isViewingPreviousPurchase}
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">GST No</Label>
                                        <Input
                                            value={purchaseForm.gstNo}
                                            onChange={(e) => setPurchaseForm({ ...purchaseForm, gstNo: e.target.value })}
                                            className="mt-1 rounded-lg border-2 border-gray-300"
                                            disabled={isViewingPreviousPurchase}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    <div>
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Payment Date
                                        </Label>
                                        <div className="relative mt-1">
                                            <Input
                                                type="date"
                                                value={purchaseForm.paymentDate}
                                                onChange={(e) => setPurchaseForm({ ...purchaseForm, paymentDate: e.target.value })}
                                                className="rounded-lg border-2 border-gray-300 bg-white shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <Clock className="h-4 w-4" />
                                            Payment Time
                                        </Label>
                                        <div className="relative mt-1">
                                            <Input
                                                type="time"
                                                value={purchaseForm.paymentTime}
                                                onChange={(e) => setPurchaseForm({ ...purchaseForm, paymentTime: e.target.value })}
                                                className="rounded-lg border-2 border-gray-300 bg-white shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Payment Mode</Label>
                                        <select
                                            value={purchaseForm.paymentMode}
                                            onChange={(e) => setPurchaseForm({ ...purchaseForm, paymentMode: e.target.value })}
                                            className="mt-1 w-full rounded-lg border-2 border-gray-300 p-2 bg-white shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                        >
                                            <option value="Cash">Cash</option>
                                            <option value="Online">Online</option>
                                            <option value="Cheque">Cheque</option>
                                            <option value="Unpaid">Unpaid</option>
                                        </select>
                                    </div>
                                </div>

                                {isViewingPreviousPurchase && (
                                    <div className="mt-4 flex justify-end">
                                        <Button
                                            onClick={handleUpdatePaymentInfo}
                                            className="rounded-lg bg-blue-600 hover:bg-blue-700"
                                        >
                                            <Save className="h-4 w-4 mr-2" />
                                            Update Payment Info
                                        </Button>
                                    </div>
                                )}

                                {/* Barcode Scanner */}
                                <div>
                                    <Label className="text-sm font-medium">Barcode Scanner</Label>
                                    <div className="relative flex gap-2 mt-1">
                                        <Input
                                            value={barcodeSearchInput}
                                            onChange={(e) => handleSearchInputChange(e.target.value)}
                                            onKeyDown={handleSearchKeyDown}
                                            onFocus={() => barcodeSearchInput.length > 0 && setSearchSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                            placeholder="Scan or search product by name/barcode"
                                            className="flex-1 rounded-lg border-2 border-gray-300"
                                            disabled={isViewingPreviousPurchase}
                                        />
                                        <Button onClick={handleBarcodeSearch} className="rounded-lg" disabled={isViewingPreviousPurchase}>
                                            <Scan className="h-4 w-4 mr-2" />
                                            Search
                                        </Button>

                                        {/* Search Suggestions */}
                                        {showSuggestions && (
                                            <div className="absolute top-full left-0 right-0 bg-white border-2 border-black rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto mt-1">
                                                {searchSuggestions.map(({ code, product }, index) => (
                                                    <div
                                                        key={product.id}
                                                        ref={(el) => (suggestionRefs.current[index] = el)}
                                                        className={`p-3 cursor-pointer border-b border-gray-100 last:border-b-0 ${index === selectedSuggestionIndex ? "bg-blue-50" : "hover:bg-gray-50"
                                                            }`}
                                                        onClick={() => selectSuggestion(product)}
                                                    >
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <div className="font-medium text-sm">{product.name}</div>
                                                                <div className="text-xs text-gray-500">{product.nameMarathi}</div>
                                                                <div className="text-xs text-gray-400">Barcode: {code}</div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="font-semibold text-green-600">₹{product.sellingPrice}</div>
                                                                <div className="text-xs text-gray-500">MRP: ₹{product.mrp}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {searchSuggestions.length === 0 && barcodeSearchInput.length > 0 && (
                                                    <div className="p-3 text-center text-gray-500">No products found.</div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {isViewingPreviousPurchase && (
                                    <div className="mt-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                                        <p className="text-blue-800 font-medium">
                                            Viewing saved purchase bill - Payment Date, Payment Time, and Payment Mode can be updated
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {billSearchTerm && (
                            <Card className="border-2 border-black shadow-lg">
                                <CardHeader>
                                    <CardTitle>Search Results</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 max-h-60 overflow-y-auto">
                                        {savedPurchases
                                            .filter(
                                                (bill) => {
                                                    const searchLower = billSearchTerm.toLowerCase();
                                                    const billNo = bill.bill_no || bill.billNo;
                                                    return (
                                                        bill.supplierName?.toLowerCase().includes(searchLower) ||
                                                        bill.supplier_name?.toLowerCase().includes(searchLower) ||
                                                        bill.contactNo?.includes(billSearchTerm) ||
                                                        bill.contact_no?.includes(billSearchTerm) ||
                                                        billNo?.toString().includes(billSearchTerm)
                                                    );
                                                },
                                            )
                                            .map((bill) => (
                                                <div
                                                    key={bill.id}
                                                    className="p-3 border rounded-lg cursor-pointer hover:bg-gray-50 flex justify-between items-center"
                                                    onClick={async () => {
                                                        const billNo = bill.bill_no || bill.billNo;
                                                        setPurchaseBillNo(billNo);
                                                        const updatedPurchases = await getPurchases();
                                                        setSavedPurchases(updatedPurchases);
                                                        loadBillData(billNo, updatedPurchases);
                                                        setBillSearchTerm("");
                                                    }}
                                                >
                                                    <div>
                                                        <div className="font-medium">Bill #{bill.bill_no || bill.billNo}</div>
                                                        <div className="text-sm text-gray-600">{bill.supplier_name || bill.supplierName}</div>
                                                        <div className="text-xs text-gray-500">Contact: {bill.contact_no || bill.contactNo}</div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-sm font-medium">{bill.payment_date || bill.paymentDate}</div>
                                                        <div className="text-xs text-gray-500">{bill.payment_mode || bill.paymentMode}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        {savedPurchases.filter(
                                            (bill) => {
                                                const searchLower = billSearchTerm.toLowerCase();
                                                const billNo = bill.bill_no || bill.billNo;
                                                return (
                                                    bill.supplierName?.toLowerCase().includes(searchLower) ||
                                                    bill.supplier_name?.toLowerCase().includes(searchLower) ||
                                                    bill.contactNo?.includes(billSearchTerm) ||
                                                    bill.contact_no?.includes(billSearchTerm) ||
                                                    billNo?.toString().includes(billSearchTerm)
                                                );
                                            },
                                        ).length === 0 && (
                                                <div className="text-center text-gray-500 py-4">No bills found matching "{billSearchTerm}"</div>
                                            )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Product Details - Show all found products with horizontal layout */}
                        {foundProducts.length > 0 && (
                            <Card className="border-2 border-black shadow-lg">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle>Product Details ({foundProducts.length} items)</CardTitle>
                                        {!isViewingPreviousPurchase && (
                                            <div className="flex gap-2">
                                                <Button onClick={handleSaveAllProducts} className="rounded-lg">
                                                    <Save className="h-4 w-4 mr-2" />
                                                    Save All Products
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    onClick={() => setFoundProducts([])}
                                                    className="rounded-lg border-2 border-gray-300"
                                                >
                                                    <X className="h-4 w-4 mr-2" />
                                                    Clear All
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="font-semibold text-lg">Total Purchase Price:</h4>
                                        <span className="text-2xl font-bold text-green-600">₹{totalPurchaseAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="space-y-6">
                                        {foundProducts.map((product, index) => (
                                            <div key={product.id} className="border rounded-lg p-4 bg-gray-50">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h4 className="font-semibold">Product {index + 1}</h4>
                                                    {!isViewingPreviousPurchase && (
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => setFoundProducts((prev) => prev.filter((p) => p.id !== product.id))}
                                                            className="rounded-lg"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-10 gap-3">
                                                    {" "}
                                                    {/* Changed to grid-cols-10 to fit Free Item column */}
                                                    <div>
                                                        <Label className="text-sm font-medium">Product Name</Label>
                                                        <Input
                                                            value={product.name}
                                                            onChange={(e) => handleProductUpdate(product.id, "name", e.target.value)}
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm"
                                                            placeholder="Product name"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">Marathi Name</Label>
                                                        <Input
                                                            value={product.nameMarathi}
                                                            onChange={(e) => handleProductUpdate(product.id, "nameMarathi", e.target.value)}
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm"
                                                            placeholder="Marathi name"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    {/* Free Item Column - Moved next to Marathi Name */}
                                                    <div>
                                                        <Label className="text-sm font-medium">Free Item</Label>
                                                        <Input
                                                            type="text"
                                                            value={product.freeItemText || ""}
                                                            onChange={(e) => handleProductUpdate(product.id, "freeItemText", e.target.value)}
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm"
                                                            placeholder="e.g. Buy 1 Get 1 Free"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">Barcode No</Label>
                                                        <Input
                                                            value={product.barcode}
                                                            onChange={(e) => handleProductUpdate(product.id, "barcode", e.target.value)}
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm"
                                                            placeholder="Barcode"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">Stock</Label>
                                                        <Input
                                                            type="number"
                                                            value={product.stock}
                                                            onChange={(e) =>
                                                                handleProductUpdate(product.id, "stock", Number.parseInt(e.target.value) || 0)
                                                            }
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            style={numberInputStyle}
                                                            min="0"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">MRP</Label>
                                                        <Input
                                                            type="number"
                                                            value={product.mrp}
                                                            onChange={(e) =>
                                                                handleProductUpdate(product.id, "mrp", Number.parseFloat(e.target.value) || 0)
                                                            }
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            style={numberInputStyle}
                                                            min="0"
                                                            step="0.01"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">Cost Price</Label>
                                                        <Input
                                                            type="number"
                                                            value={product.costPrice}
                                                            onChange={(e) =>
                                                                handleProductUpdate(product.id, "costPrice", Number.parseFloat(e.target.value) || 0)
                                                            }
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            style={numberInputStyle}
                                                            min="0"
                                                            step="0.01"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">Selling Price</Label>
                                                        <Input
                                                            type="number"
                                                            value={product.sellingPrice}
                                                            onChange={(e) =>
                                                                handleProductUpdate(product.id, "sellingPrice", Number.parseFloat(e.target.value) || 0)
                                                            }
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            style={numberInputStyle}
                                                            min="0"
                                                            step="0.01"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">Wholesale Price</Label>
                                                        <Input
                                                            type="number"
                                                            value={product.wholesalePrice}
                                                            onChange={(e) =>
                                                                handleProductUpdate(
                                                                    product.id,
                                                                    "wholesalePrice",
                                                                    Number.parseFloat(e.target.value) || 0,
                                                                )
                                                            }
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            style={numberInputStyle}
                                                            min="0"
                                                            step="0.01"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-sm font-medium">Purchase Qty</Label>
                                                        <Input
                                                            type="number"
                                                            value={product.purchaseQuantity}
                                                            onChange={(e) =>
                                                                handleProductUpdate(
                                                                    product.id,
                                                                    "purchaseQuantity",
                                                                    Number.parseFloat(e.target.value) || 0,
                                                                )
                                                            }
                                                            className="mt-1 rounded-lg border-2 border-gray-300 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            style={numberInputStyle}
                                                            min="0.01"
                                                            step="0.01"
                                                            disabled={isViewingPreviousPurchase}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}

                {/* Inventory Tab */}
                {activeTab === "inventory" && (
                    <div className="space-y-6">
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Inventory Management</CardTitle>
                                    <div className="flex items-center gap-2">
                                        <Search className="h-4 w-4" />
                                        <Input
                                            placeholder="Search products by name or barcode..."
                                            value={inventorySearchTerm}
                                            onChange={(e) => setInventorySearchTerm(e.target.value)}
                                            className="w-80 rounded-lg border-2 border-gray-300"
                                        />
                                        <Button className="rounded-lg" onClick={handleUpdateAllStock}>
                                            <Save className="h-4 w-4 mr-2" />
                                            Update Stock
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Product Name
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Marathi Name
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Barcode
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Stock
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    MRP
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Cost Price
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Selling Price
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Wholesale Price
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {products
                                                .filter(
                                                    (product) =>
                                                        product.name?.toLowerCase().includes(inventorySearchTerm.toLowerCase()) ||
                                                        product.nameMarathi?.includes(inventorySearchTerm) ||
                                                        product.barcode?.split(",").some((code) => code.trim().includes(inventorySearchTerm)),
                                                )
                                                .map((product) => (
                                                    <tr key={product.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                            {product.name}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.nameMarathi}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            <Input
                                                                value={product.barcode}
                                                                onChange={(e) => {
                                                                    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, barcode: e.target.value } : p));
                                                                    setModifiedProducts(prev => new Set(prev).add(product.id));
                                                                }}
                                                                className="w-full rounded-lg border-2 border-gray-300"
                                                                placeholder="Barcode"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            <Input
                                                                type="number"
                                                                value={product.stock}
                                                                onChange={(e) => {
                                                                    const newStock = Number.parseInt(e.target.value) || 0
                                                                    setProducts((prev) =>
                                                                        prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p)),
                                                                    )
                                                                    setModifiedProducts((prev) => new Set(prev).add(product.id))
                                                                }}
                                                                className="w-20 text-center rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                                style={numberInputStyle}
                                                                min="0"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">₹{product.mrp}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">₹{product.costPrice}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">₹{product.sellingPrice}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">₹{product.wholesalePrice}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            <div className="flex items-center gap-2">
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleViewProductHistory(product.id)}
                                                                    className="rounded-lg border-gray-300"
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="destructive"
                                                                    onClick={() => handleDeleteProduct(product.id)}
                                                                    className="rounded-lg"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Sales Report Tab */}
                {activeTab === "sales" && (
                    <div className="space-y-6">
                        {/* Date Range Selection */}
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle>Sales Report</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-4 mb-4">
                                    <Label>Date Range:</Label>
                                    <div className="flex gap-2">
                                        {["day", "week", "month", "year", "custom"].map((range) => (
                                            <Button
                                                key={range}
                                                size="sm"
                                                variant={salesDateRange === range ? "default" : "outline"}
                                                onClick={() => setSalesDateRange(range)}
                                                className="rounded-lg capitalize"
                                            >
                                                {range === "day"
                                                    ? "Daily"
                                                    : range === "week"
                                                        ? "Weekly"
                                                        : range === "month"
                                                            ? "Monthly"
                                                            : range === "year"
                                                                ? "Yearly"
                                                                : "Custom"}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {salesDateRange === "custom" && (
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <Label className="text-sm font-medium flex items-center gap-2">
                                                <Calendar className="h-4 w-4" />
                                                Start Date
                                            </Label>
                                            <div className="relative mt-1">
                                                <Input
                                                    type="date"
                                                    value={customStartDate}
                                                    onChange={(e) => setCustomStartDate(e.target.value)}
                                                    className="rounded-lg border-2 border-gray-300 bg-white shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 hover:border-blue-400 transition-colors"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium flex items-center gap-2">
                                                <Calendar className="h-4 w-4" />
                                                End Date
                                            </Label>
                                            <div className="relative mt-1">
                                                <Input
                                                    type="date"
                                                    value={customEndDate}
                                                    onChange={(e) => setCustomEndDate(e.target.value)}
                                                    className="rounded-lg border-2 border-gray-300 bg-white shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 hover:border-blue-400 transition-colors"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Sales Summary Cards - Similar to POS Daily Sales */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                                    <Card className="border-2 border-black shadow-lg">
                                        <CardContent className="p-6">
                                            <div className="text-2xl font-bold text-green-600">₹{Math.round(salesData.totalSales)}</div>
                                            <p className="text-gray-600">Total Sales</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="border-2 border-black shadow-lg">
                                        <CardContent className="p-6">
                                            <div className="text-2xl font-bold text-blue-600">{salesData.totalTransactions}</div>
                                            <p className="text-gray-600">Total Transactions</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="border-2 border-black shadow-lg">
                                        <CardContent className="p-6">
                                            <div className="text-2xl font-bold text-orange-600">₹{Math.round(salesData.cashSales)}</div>
                                            <p className="text-gray-600">Cash Sales</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="border-2 border-black shadow-lg">
                                        <CardContent className="p-6">
                                            <div className="text-2xl font-bold text-purple-600">₹{Math.round(salesData.onlineSales)}</div>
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
                                                    <span className="font-semibold text-orange-600">₹{Math.round(salesData.cashSales)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Online:</span>
                                                    <span className="font-semibold text-purple-600">₹{Math.round(salesData.onlineSales)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Card:</span>
                                                    <span className="font-semibold text-blue-600">₹{Math.round(salesData.cardSales)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Credit:</span>
                                                    <span className="font-semibold text-red-600">₹{Math.round(salesData.creditSales)}</span>
                                                </div>
                                                <Separator />
                                                <div className="flex justify-between text-lg font-bold">
                                                    <span>Total Sales:</span>
                                                    <span className="text-green-600">₹{Math.round(salesData.totalSales)}</span>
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
                                                        {salesData.totalTransactions > 0
                                                            ? Math.round(salesData.totalSales / salesData.totalTransactions)
                                                            : 0}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Date Range:</span>
                                                    <span className="font-semibold">
                                                        {salesDateRange === "day"
                                                            ? "Today"
                                                            : salesDateRange === "week"
                                                                ? "Last 7 days"
                                                                : salesDateRange === "month"
                                                                    ? "This month"
                                                                    : salesDateRange === "year"
                                                                        ? "This year"
                                                                        : "Custom range"}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Total Bills:</span>
                                                    <span className="font-semibold">{salesData.totalTransactions}</span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Out of Stock Tab */}
                {activeTab === "outofstock" && (
                    <div className="space-y-6">
                        <Card className="border-2 border-black shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5 text-red-500" />
                                    Out of Stock Products ({outOfStockProducts.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {outOfStockProducts.length === 0 ? (
                                    <div className="text-center py-8">
                                        <div className="text-green-600 text-lg font-semibold mb-2">All products are in stock!</div>
                                        <p className="text-gray-500">No products are currently out of stock.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {outOfStockProducts.map((product) => (
                                            <div key={product.id} className="border-2 border-red-200 rounded-lg p-4 bg-red-50">
                                                <div className="flex items-center justify-between mb-2">
                                                    <AlertTriangle className="h-5 w-5 text-red-500" />
                                                    <span className="text-xs text-red-600 font-semibold">OUT OF STOCK</span>
                                                </div>
                                                <div className="font-medium text-sm mb-1">{product.name}</div>
                                                <div className="text-xs text-gray-500 mb-2">{product.nameMarathi}</div>
                                                <div className="text-xs text-gray-400 mb-2">Barcode: {product.barcode}</div>
                                                <div className="text-sm font-semibold text-green-600 mb-2">MRP: ₹{product.mrp}</div>
                                                <div className="text-xs text-gray-500 mb-2">Selling: ₹{product.sellingPrice}</div>
                                                <div className="text-xs text-gray-500">Supplier: {outOfStockSuppliers[product.id] || "N/A"}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Side Panel for Products */}
                {/* {showSidePanel && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
                        <div className="fixed left-0 top-0 h-full w-96 bg-white shadow-2xl">
                            <div className="p-4 border-b">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold text-lg">All Products</h3>
                                    <Button variant="ghost" size="sm" onClick={() => setShowSidePanel(false)}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Search className="h-4 w-4" />
                                    <Input
                                        placeholder="Search products..."
                                        value={sidebarSearchTerm}
                                        onChange={(e) => setSidebarSearchTerm(e.target.value)}
                                        className="rounded-lg border-2 border-gray-300"
                                    />
                                </div>
                            </div>
                            <div className="p-4 h-full overflow-y-auto">
                                <div className="space-y-2">
                                    {filteredSidebarProducts.map((product) => (
                                        <div
                                            key={product.id}
                                            className="p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                                            onClick={() => setSelectedProductView(product)}
                                        >
                                            <div className="font-medium">{product.name}</div>
                                            <div className="text-sm text-gray-500">{product.nameMarathi}</div>
                                            <div className="text-sm text-gray-400">Barcode: {product.barcode}</div>
                                            <div className="text-sm">
                                                Stock:{" "}
                                                <span className={product.stock === 0 ? "text-red-600 font-semibold" : "text-green-600"}>
                                                    {product.stock}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )} */}

                {/* Product View Panel */}
                {selectedProductView && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                        <div className="bg-white p-6 rounded-xl border shadow-2xl w-11/12">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-xl">Product Details</h3>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedProductView(null)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Product Name</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">{selectedProductView.name}</div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Marathi Name</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">{selectedProductView.nameMarathi}</div>
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium text-gray-700">Barcode</Label>
                                    <div className="mt-1 p-2 bg-gray-50 rounded-lg border">{selectedProductView.barcode}</div>
                                </div>
                                <div className="grid grid-cols-5 gap-4">
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Stock</Label>
                                        <div
                                            className={`mt-1 p-2 bg-gray-50 rounded-lg border ${selectedProductView.stock === 0 ? "text-red-600 font-semibold" : "text-green-600"}`}
                                        >
                                            {selectedProductView.stock}
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">MRP</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">₹{selectedProductView.mrp}</div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Cost Price</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">₹{selectedProductView.costPrice}</div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Selling Price</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">₹{selectedProductView.sellingPrice}</div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Wholesale Price</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">₹{selectedProductView.wholesalePrice}</div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Free Item</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border text-green-600 font-semibold">
                                            {selectedProductView.freeItemText || "None"}
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Purchase Date</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">
                                            {selectedProductView.purchaseDate?.toLocaleDateString() || "N/A"}
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-700">Supplier</Label>
                                        <div className="mt-1 p-2 bg-gray-50 rounded-lg border">{selectedProductView.supplier || "N/A"}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Settings Modal */}
                {showSettings && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-xl w-[800px] border shadow-2xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-xl text-gray-800">Settings</h3>
                                <Button variant="ghost" size="sm" onClick={() => setShowSettings(false)} className="rounded-full">
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            <div className="space-y-6">
                                {/* Change Login Credentials Card */}
                                <Card className="border-2 border-gray-200 shadow-sm">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="flex items-center gap-3 text-lg">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                <Key className="h-5 w-5 text-blue-600" />
                                            </div>
                                            Change Login Credentials
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <Label className="text-sm font-medium text-gray-700">Current Username</Label>
                                                <Input
                                                    value={currentUsername}
                                                    onChange={(e) => setCurrentUsername(e.target.value)}
                                                    placeholder="Enter current username"
                                                    className="mt-1 rounded-lg border-2 border-gray-200 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-sm font-medium text-gray-700">New Username</Label>
                                                <Input
                                                    value={newUsername}
                                                    onChange={(e) => setNewUsername(e.target.value)}
                                                    placeholder="Enter new username"
                                                    className="mt-1 rounded-lg border-2 border-gray-200 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-sm font-medium text-gray-700">New Password</Label>
                                                <div className="relative mt-1">
                                                    <Input
                                                        type={showNewPassword ? "text" : "password"}
                                                        value={newPassword}
                                                        onChange={(e) => setNewPassword(e.target.value)}
                                                        placeholder="Enter new password"
                                                        className="rounded-lg border-2 border-gray-200 focus:border-blue-500 pr-10"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                                    >
                                                        {showNewPassword ? (
                                                            <EyeOff className="h-4 w-4 text-gray-400" />
                                                        ) : (
                                                            <Eye className="h-4 w-4 text-gray-400" />
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700">Verification Email</Label>
                                            <Input
                                                type="email"
                                                value={verificationEmail}
                                                onChange={(e) => setVerificationEmail(e.target.value)}
                                                placeholder="Enter your email for verification"
                                                className="mt-1 rounded-lg border-2 border-gray-200 focus:border-blue-500"
                                            />
                                        </div>
                                        <Button
                                            onClick={handleCredentialChange}
                                            className="w-full rounded-lg bg-blue-600 hover:bg-blue-700"
                                            disabled={!currentUsername || !newUsername || !newPassword || !verificationEmail}
                                        >
                                            <Save className="h-4 w-4 mr-2" />
                                            Update Credentials
                                        </Button>
                                    </CardContent>
                                </Card>

                                {/* Manage Employees Card */}
                                <Card className="border-2 border-gray-200 shadow-sm">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="flex items-center gap-3 text-lg">
                                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                <Key className="h-5 w-5 text-green-600" />
                                            </div>
                                            Manage Employees
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {/* Current Employees */}
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700 mb-3 block">Current Employees</Label>
                                            <div className="space-y-2">
                                                {employees.map((employee) => (
                                                    <div
                                                        key={employee.id}
                                                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                                <User className="h-4 w-4 text-blue-600" />
                                                            </div>
                                                            <div>
                                                                <div className="font-medium text-gray-800">{employee.username}</div>
                                                                <div className="text-sm text-gray-500 capitalize">{employee.role}</div>
                                                            </div>
                                                        </div>
                                                        {employee.role !== 'admin' && (
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                onClick={() => handleDeleteEmployee(employee.id)}
                                                                className="rounded-lg"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <Separator className="my-4" />

                                        {/* Add New Employee */}
                                        <div>
                                            <Label className="text-sm font-medium text-gray-700 mb-3 block">Add New Employee</Label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <Input
                                                    value={newEmployeeName}
                                                    onChange={(e) => setNewEmployeeName(e.target.value)}
                                                    placeholder="Employee name"
                                                    className="rounded-lg border-2 border-gray-200 focus:border-green-500"
                                                />
                                                <select
                                                    value={newEmployeeRole}
                                                    onChange={(e) => setNewEmployeeRole(e.target.value)}
                                                    className="rounded-lg border-2 border-gray-200 focus:border-green-500 p-2 bg-white"
                                                >
                                                    <option value="cashier">Cashier</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 mt-3">
                                                <Input
                                                    type="email"
                                                    value={newEmployeeEmail}
                                                    onChange={(e) => setNewEmployeeEmail(e.target.value)}
                                                    placeholder="Enter Your Email"
                                                    className="rounded-lg border-2 border-gray-200 focus:border-green-500"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 mt-3">
                                                <Input
                                                    type="password"
                                                    value={newEmployeePassword}
                                                    onChange={(e) => setNewEmployeePassword(e.target.value)}
                                                    placeholder="Enter Password"
                                                    className="rounded-lg border-2 border-gray-200 focus:border-green-500"
                                                />
                                                <Input
                                                    type="password"
                                                    value={newEmployeeConfirmPassword}
                                                    onChange={(e) => setNewEmployeeConfirmPassword(e.target.value)}
                                                    placeholder="Confirm Password"
                                                    className="rounded-lg border-2 border-gray-200 focus:border-green-500"
                                                />
                                            </div>
                                            <Button
                                                onClick={handleAddEmployee}
                                                className="w-full mt-3 rounded-lg bg-green-600 hover:bg-green-700"
                                                disabled={!newEmployeeName || !newEmployeeRole || !newEmployeePassword || !newEmployeeConfirmPassword}
                                            >
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Employee
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                )}

                {/* Barcode Not Found Modal */}
                {showBarcodeNotFound && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg w-96 border-2 border-black">
                            <h3 className="font-semibold text-lg mb-4 text-red-600">Barcode Not Found!!!</h3>
                            <p className="text-gray-600 mb-4">Would you like to create a new product with this barcode?</p>
                            <div className="flex gap-3 justify-end">
                                <Button variant="outline" onClick={() => setShowBarcodeNotFound(false)} className="rounded-lg">
                                    Cancel
                                </Button>
                                <Button onClick={handleCreateNewProduct} className="rounded-lg">
                                    Create New Product
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* New Product Form Modal */}
                {showNewProductForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-xl w-[600px] border shadow-2xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-xl text-gray-800">Create New Product</h3>
                                <Button variant="ghost" size="sm" onClick={() => setShowNewProductForm(false)} className="rounded-full">
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-sm font-medium">Product Name</Label>
                                        <Input
                                            value={newProductData.name}
                                            onChange={(e) => setNewProductData({ ...newProductData, name: e.target.value })}
                                            className="mt-1 rounded-lg border-2 border-gray-300"
                                            placeholder="Enter product name"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Marathi Name</Label>
                                        <Input
                                            value={newProductData.nameMarathi}
                                            onChange={(e) => setNewProductData({ ...newProductData, nameMarathi: e.target.value })}
                                            className="mt-1 rounded-lg border-2 border-gray-300"
                                            placeholder="Enter Marathi name"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <Label className="text-sm font-medium">Barcode No</Label>
                                        <Input
                                            value={newProductData.barcode}
                                            onChange={(e) => setNewProductData({ ...newProductData, barcode: e.target.value })}
                                            className="mt-1 rounded-lg border-2 border-gray-300"
                                            placeholder="Enter barcode"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Stock</Label>
                                        <Input
                                            type="number"
                                            value={newProductData.stock}
                                            onChange={(e) =>
                                                setNewProductData({ ...newProductData, stock: Number.parseInt(e.target.value) || 0 })
                                            }
                                            className="mt-1 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            style={numberInputStyle}
                                            min="0"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Free Item</Label>
                                        <Input
                                            type="text"
                                            value={newProductData.freeItemText}
                                            onChange={(e) => setNewProductData({ ...newProductData, freeItemText: e.target.value })}
                                            className="mt-1 rounded-lg border-2 border-gray-300"
                                            placeholder="e.g. Buy 1 Get 1 Free"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-4 gap-4">
                                    <div>
                                        <Label className="text-sm font-medium">MRP</Label>
                                        <Input
                                            type="number"
                                            value={newProductData.mrp}
                                            onChange={(e) =>
                                                setNewProductData({ ...newProductData, mrp: Number.parseFloat(e.target.value) || 0 })
                                            }
                                            className="mt-1 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            style={numberInputStyle}
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Cost Price</Label>
                                        <Input
                                            type="number"
                                            value={newProductData.costPrice}
                                            onChange={(e) =>
                                                setNewProductData({ ...newProductData, costPrice: Number.parseFloat(e.target.value) || 0 })
                                            }
                                            className="mt-1 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            style={numberInputStyle}
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Selling Price</Label>
                                        <Input
                                            type="number"
                                            value={newProductData.sellingPrice}
                                            onChange={(e) =>
                                                setNewProductData({ ...newProductData, sellingPrice: Number.parseFloat(e.target.value) || 0 })
                                            }
                                            className="mt-1 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            style={numberInputStyle}
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Wholesale Price</Label>
                                        <Input
                                            type="number"
                                            value={newProductData.wholesalePrice}
                                            onChange={(e) =>
                                                setNewProductData({ ...newProductData, wholesalePrice: Number.parseFloat(e.target.value) || 0 })
                                            }
                                            className="mt-1 rounded-lg border-2 border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            style={numberInputStyle}
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-3 justify-end mt-6">
                                    <Button variant="outline" onClick={() => setShowNewProductForm(false)} className="rounded-lg">
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleSaveNewProduct}
                                        className="rounded-lg"
                                        disabled={!newProductData.name || !newProductData.barcode}
                                    >
                                        <Save className="h-4 w-4 mr-2" />
                                        Save Product
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* New Bill Confirmation Modal */}
                {showNewBillConfirm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg w-80 border-2 border-black">
                            <h3 className="font-semibold text-lg mb-4">Create a new purchase bill?</h3>
                            <div className="flex gap-3 justify-end">
                                <Button variant="outline" onClick={() => setShowNewBillConfirm(false)} className="rounded-lg">
                                    Cancel
                                </Button>
                                <Button onClick={confirmNewBill} className="rounded-lg">
                                    OK
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Product History Modal */}
                {showProductHistory && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg w-96 border-2 border-black">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-lg">Product Purchase History</h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        setShowProductHistory(false)
                                        setProductHistory(null)
                                    }}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                            {productHistory ? (
                                <div className="space-y-3">
                                    <div>
                                        <Label className="text-sm font-medium text-gray-600">Supplier Name</Label>
                                        <p className="text-base font-semibold">{productHistory.supplierName}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-600">Purchase Date</Label>
                                        <p className="text-base font-semibold">
                                            {new Date(productHistory.purchaseDate).toLocaleDateString('en-IN')}
                                        </p>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-600">Last Cost Price</Label>
                                        <p className="text-base font-semibold">₹{productHistory.costPrice}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium text-gray-600">Last Quantity</Label>
                                        <p className="text-base font-semibold">{productHistory.quantity}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-500">No purchase history found for this product.</p>
                            )}
                            <div className="flex justify-end mt-6">
                                <Button
                                    onClick={() => {
                                        setShowProductHistory(false)
                                        setProductHistory(null)
                                    }}
                                    className="rounded-lg"
                                >
                                    Close
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}