# 🛒 MAMTA STORE - Point of Sale System

<div align="center">

![MAMTA Store](https://img.shields.io/badge/MAMTA-Store-yellow?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)

**A modern, full-featured Point of Sale (POS) system for grocery stores with bilingual support (English & Marathi)**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Installation](#-installation) • [Usage](#-usage) • [Screenshots](#-screenshots)

</div>

---

## 📋 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 About

MAMTA Store POS is a comprehensive point-of-sale system designed specifically for grocery stores. It features a modern, intuitive interface with full support for Marathi language, making it perfect for Indian retail businesses. The system handles everything from inventory management to sales tracking, with built-in support for multiple payment methods and WhatsApp bill sharing.

### Why MAMTA Store POS?

- ✅ **Bilingual Support** - Full English & Marathi interface
- ✅ **Real-time Inventory** - Automatic stock updates with every sale
- ✅ **Multiple Payment Modes** - Cash, Card, Online, and Credit
- ✅ **WhatsApp Integration** - Send bills directly to customers
- ✅ **Purchase Management** - Track supplier purchases and stock additions
- ✅ **Sales Analytics** - Comprehensive reports with date filtering
- ✅ **User Management** - Role-based access (Admin & Cashier)
- ✅ **Secure Authentication** - Password reset via email OTP

---

## ✨ Features

### 🏪 Point of Sale (POS)
- **Fast Product Search** - Search by barcode, name, or Marathi name
- **Auto-suggestions** - Smart product suggestions as you type
- **Quick Quantity Update** - Type `+5` to add 5 to last item
- **Multiple Payment Methods** - Cash, Card, Online, Credit
- **Bill Printing** - Professional bill format
- **WhatsApp Sharing** - Send bills via WhatsApp
- **Stock Validation** - Prevents overselling
- **Retail & Wholesale Pricing** - Switch between pricing modes

### 👨‍💼 Admin Dashboard
- **Purchase Management** - Create purchase bills from suppliers
- **Inventory Control** - View and edit all products
- **Sales Reports** - Filter by day, week, month, year, or custom range
- **Out of Stock Alerts** - Track products with zero stock
- **Employee Management** - Add/remove users with roles
- **Credential Management** - Update login credentials securely
- **Product History** - Track purchase and sale history

### 🔐 Security Features
- **Password Hashing** - Bcrypt encryption for passwords
- **Email OTP Verification** - Secure password reset
- **Role-based Access** - Admin and Cashier roles
- **Session Management** - Secure user sessions

### 📊 Reporting & Analytics
- **Daily Sales Summary** - Real-time sales tracking
- **Payment Breakdown** - Cash, Card, Online, Credit totals
- **Transaction History** - Complete bill history
- **Date Range Filtering** - Custom date range reports
- **Supplier Tracking** - Track purchases by supplier

---

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Vite** - Fast build tool
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/ui** - Beautiful UI components
- **Lucide React** - Icon library
- **Axios** - HTTP client

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MySQL** - Relational database
- **Bcrypt** - Password hashing
- **Nodemailer** - Email sending
- **dotenv** - Environment variables

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v8 or higher) - [Download](https://dev.mysql.com/downloads/)
- **npm** or **yarn** - Package manager
- **Git** - Version control

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/AmitPatil8221/POS-Web-Application.git
cd POS-Web-Application
```

### 2. Database Setup

```sql
-- Create database
CREATE DATABASE mamta_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Import the database schema
mysql -u root -p mamta_store < database/schema.sql
```

### 3. Backend Setup

```bash
# Navigate to backend directory
cd Mamta-Store-Backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env file with your credentials
# nano .env  (or use any text editor)
```

### 4. Frontend Setup

```bash
# Navigate to frontend directory
cd ../Mamta-Store

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env file if needed
# nano .env  (or use any text editor)
```

---

## ⚙️ Configuration

### Backend Environment Variables (`.env`)

```env
# Gmail Configuration for OTP emails
MAMTA_GMAIL_USER=your-email@gmail.com
MAMTA_GMAIL_APP_PASSWORD=your-app-password

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your-password
DB_NAME=mamta_store
```

### Frontend Environment Variables (`.env`)

```env
# Backend API URL
VITE_API_BASE_URL=http://localhost:4000/mamta
```

### Gmail App Password Setup

1. Enable 2-Step Verification on your Gmail account
2. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Generate a new app password for "Mail"
4. Copy the 16-character password to `MAMTA_GMAIL_APP_PASSWORD`

---

## 🎮 Usage

### Starting the Application

#### 1. Start MySQL Database
```bash
# Ensure MySQL is running
mysql.server start  # macOS
# or
sudo service mysql start  # Linux
# or check Windows Services for MySQL
```

#### 2. Start Backend Server
```bash
cd Mamta-Store-Backend
npm start
# or for development with auto-reload
nodemon server.js
```
Backend runs on: `http://localhost:4000`

#### 3. Start Frontend
```bash
cd Mamta-Store
npm run dev
```
Frontend runs on: `http://localhost:5173`

#### 4. Access the Application
Open your browser and navigate to: `http://localhost:5173`

### Default Login Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`

**Cashier Account:**
- Create via Admin Dashboard → Settings → Employee Management

---

## 📁 Project Structure

```
POS-Web-Application/
│
├── Mamta-Store-Frontend/           # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/             # React components
│   │   │   ├── login-page.jsx      # Login & password reset
│   │   │   ├── pos-dashboard.jsx   # POS interface
│   │   │   └── admin-interface.jsx # Admin dashboard
│   │   ├── lib/
│   │   │   └── api.js             # API client
│   │   ├── hooks/
│   │   │   └── useApi.js          # Custom React hooks
│   │   └── main.jsx               # Entry point
│   ├── .env.example               # Environment template
│   ├── .gitignore
│   └── package.json
│
├── Mamta-Store-Backend/           # Backend (Node.js + Express)
│   ├── routes/
│   │   ├── auth.js                # Authentication routes
│   │   ├── products.js            # Product CRUD
│   │   ├── sales.js               # Sales management
│   │   ├── purchases.js           # Purchase management
│   │   └── users.js               # User management
│   ├── utils/
│   │   ├── db.js                  # Database connection
│   │   ├── emailService.js        # Email OTP service
│   │   ├── config.js              # Configuration
│   │   └── result.js              # Response formatter
│   ├── server.js                  # Main server file
│   ├── .env.example               # Environment template
│   ├── .gitignore
│   └── package.json
|
└── README.md                       # This file
```

---

## 📡 API Documentation

### Authentication Endpoints

#### Login
```http
POST /mamta/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

#### Request Password Reset OTP
```http
POST /mamta/auth/password-reset/request-otp
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Verify OTP
```http
POST /mamta/auth/password-reset/verify-otp
Content-Type: application/json

{
  "email": "user@example.com",
  "otp": "123456"
}
```

#### Reset Password
```http
POST /mamta/auth/password-reset/reset
Content-Type: application/json

{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "newpassword123"
}
```

### Product Endpoints

```http
GET    /mamta/products              # Get all products
POST   /mamta/products              # Add new product
PUT    /mamta/products/:id          # Update product
DELETE /mamta/products/:id          # Delete product
GET    /mamta/products/:id/history  # Get product history
```

### Sales Endpoints

```http
GET    /mamta/sales                 # Get all sales
POST   /mamta/sales                 # Create new sale
PUT    /mamta/sales/:id             # Update sale payment
PUT    /mamta/sales/:id/whatsapp    # Mark WhatsApp sent
```

### Purchase Endpoints

```http
GET    /mamta/purchases             # Get all purchases
POST   /mamta/purchases             # Create new purchase
PUT    /mamta/purchases/:id         # Update purchase payment
```

### User Endpoints

```http
GET    /mamta/users                 # Get all users
POST   /mamta/users                 # Add new user
DELETE /mamta/users/:id             # Delete user
PUT    /mamta/users/credentials     # Update credentials
```

---

## 🗄️ Database Schema

### Main Tables

#### `users`
- User authentication and role management
- Columns: `id`, `username`, `password`, `email`, `role`, `is_active`

#### `products`
- Product inventory and pricing
- Columns: `id`, `name`, `name_marathi`, `barcode`, `stock`, `mrp`, `cost_price`, `selling_price`, `wholesale_price`, `free_item_text`

#### `sales`
- Sales bill headers
- Columns: `id`, `bill_no`, `customer_name`, `mobile_number`, `total_mrp`, `total_discount`, `final_amount`, `cash_payment`, `online_payment`, `card_payment`, `credit_payment`, `employee_username`, `whatsapp_sent`

#### `sale_items`
- Individual items in each sale
- Columns: `id`, `sale_id`, `product_id`, `quantity`, `mrp`, `discount`, `price_per_unit`, `total`

#### `purchases`
- Purchase bill headers
- Columns: `id`, `bill_no`, `supplier_name`, `contact_no`, `gst_no`, `total_amount`, `payment_date`, `payment_mode`

#### `purchase_items`
- Individual items in each purchase
- Columns: `id`, `purchase_id`, `product_id`, `quantity`, `cost_price`

#### `password_resets`
- OTP storage for password reset
- Columns: `id`, `user_id`, `otp`, `expires_at`, `used`

---

## 🎨 Screenshots
<img width="1919" height="868" alt="Login Page" src="https://github.com/user-attachments/assets/42483a97-3609-44b9-ade1-d5408f4e4e06" />
<img width="1919" height="869" alt="POS-Dashboard" src="https://github.com/user-attachments/assets/03cb97eb-9737-4f2f-ab79-b1f5a67ddc1b" />
<img width="1919" height="867" alt="Admin Dashboard" src="https://github.com/user-attachments/assets/55dfbf6f-58e1-4a9e-ac1a-f990b25a9794" />
<img width="1919" height="866" alt="sales report" src="https://github.com/user-attachments/assets/3256e0b6-e0e5-4a5a-b125-e6095689fd83" />

### Login Page
- Clean, modern login interface
- Forgot password with email OTP
- Bilingual support

### POS Dashboard
- Fast product search with suggestions
- Real-time bill calculation
- Multiple payment methods
- WhatsApp bill sharing

### Admin Dashboard
- Purchase management
- Inventory control
- Sales reports with charts
- Employee management

---

## 🔧 Troubleshooting

### Common Issues

**Issue: Marathi text showing as ????**
- Database must use `utf8mb4` charset
- Check `db.js` has `charset: 'utf8mb4'`
- Verify table columns are `utf8mb4`

**Issue: Frontend can't connect to backend**
- Check `VITE_API_BASE_URL` in frontend `.env`
- Ensure backend is running on port 4000
- Check CORS is enabled in backend

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**MAMTA Store Development Team**

- GitHub: [@AmitPatil8221](https://github.com/AmitPatil8221)
- Email: amitvpatil8221@gmail.com

---

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - UI Library
- [Express.js](https://expressjs.com/) - Backend Framework
- [MySQL](https://www.mysql.com/) - Database
- [Tailwind CSS](https://tailwindcss.com/) - CSS Framework
- [Shadcn/ui](https://ui.shadcn.com/) - UI Components
- [Lucide Icons](https://lucide.dev/) - Icon Library

---

## 📞 Support

For support, email amitvpatil8221@gmail.com or open an issue on GitHub.

---

<div align="center">

**Made with ❤️ for Indian Grocery Stores**

⭐ Star this repo if you find it helpful!

</div>
