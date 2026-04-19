<<<<<<< HEAD

# smart-fruit-shop-manager

=======

# 🍎 Smart Fruit Shop Manager

A full-stack web application for Indian fruit shop owners to manage income, expenses, and GST accounting — without needing any accounting knowledge.

---

## ✨ Features

| Feature            | Details                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------ |
| 🔐 Authentication  | Secure login/register with JWT, role-based access (owner/staff)                            |
| 🏪 Shop Profile    | Shop name, owner, GST number (validated), address, contact                                 |
| 💰 Income / Sales  | Add sales with multiple items, auto GST (CGST+SGST) calculation, invoice generation        |
| 💸 Expenses        | Track expenses by category (purchase, transport, salary, rent, etc.) with input tax credit |
| 📊 Dashboard       | Live stats, income vs expense charts (daily & monthly)                                     |
| 🧾 GST Report      | Output tax, input credit, net payable (GSTR-3B ready summary)                              |
| 📈 Monthly P&L     | Full profit & loss report with daily breakdown                                             |
| 📄 Export          | Download PDF invoices, monthly reports, and Excel sheets                                   |
| 🔍 Search & Filter | Filter transactions by date, category, payment mode, keyword                               |
| 🔔 Reminders       | Auto GST filing date reminders in the navbar                                               |

---

## 🗂️ Project Structure

```
smart-fruit-shop-manager/
│
├── backend/                        # Node.js + Express API
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, Me
│   │   ├── shopController.js       # Shop profile CRUD
│   │   ├── incomeController.js     # Sales CRUD
│   │   ├── expenseController.js    # Expense CRUD
│   │   └── reportController.js     # Dashboard, GST, Monthly reports
│   ├── middleware/
│   │   └── auth.js                 # JWT verify + role guard
│   ├── models/
│   │   ├── User.js                 # User schema (bcrypt password)
│   │   ├── Shop.js                 # Shop profile schema
│   │   ├── Income.js               # Sales + GST breakdown schema
│   │   └── Expense.js              # Expense schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── shop.js
│   │   ├── income.js
│   │   ├── expense.js
│   │   └── reports.js
│   ├── utils/
│   │   └── gstCalculator.js        # CGST/SGST calculation logic
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Express entry point
│
└── frontend/                       # React + Vite + Tailwind CSS
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── api/
    │   │   └── index.js            # Axios client with JWT interceptor
    │   ├── components/
    │   │   ├── Dashboard/
    │   │   │   ├── Charts.jsx      # Recharts bar + line charts
    │   │   │   └── StatsCard.jsx   # Stat summary cards
    │   │   ├── Expense/
    │   │   │   └── AddExpenseForm.jsx
    │   │   ├── Income/
    │   │   │   ├── AddSaleForm.jsx # Multi-item sale form with live GST preview
    │   │   │   └── InvoiceModal.jsx # Printable GST invoice + PDF download
    │   │   ├── Layout/
    │   │   │   ├── Layout.jsx
    │   │   │   ├── Navbar.jsx      # GST reminder banner
    │   │   │   └── Sidebar.jsx
    │   │   ├── Reports/
    │   │   │   └── GSTReport.jsx   # GST breakdown + PDF export
    │   │   └── common/
    │   │       └── Modal.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx     # Global auth state
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Expenses.jsx
    │   │   ├── Income.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Reports.jsx
    │   │   └── Settings.jsx
    │   ├── utils/
    │   │   ├── formatters.js       # INR formatter, date helpers
    │   │   └── gstHelper.js        # Frontend GST math + GST state codes
    │   ├── App.jsx                 # Router setup
    │   ├── index.css               # Tailwind + custom styles
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 🚀 Quick Start (Local Setup)

### Prerequisites

- Node.js v18+
- MongoDB (local) **or** MongoDB Atlas (free cloud)

---

### Step 1 — Clone / Open the project

```bash
cd smart-fruit-shop-manager
```

---

### Step 2 — Set up the Backend

```bash
cd backend

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-fruit-shop
JWT_SECRET=change_this_to_a_random_strong_string
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
# Development (auto-restarts on changes)
npm run dev

# Production
npm start
```

The API runs at: **http://localhost:5000**

---

### Step 3 — Set up the Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app runs at: **http://localhost:5173**

---

## 🌐 API Endpoints

### Auth

| Method | Endpoint             | Description        |
| ------ | -------------------- | ------------------ |
| POST   | `/api/auth/register` | Create new account |
| POST   | `/api/auth/login`    | Login              |
| GET    | `/api/auth/me`       | Get current user   |
| PUT    | `/api/auth/password` | Change password    |

### Shop

| Method | Endpoint    | Description         |
| ------ | ----------- | ------------------- |
| GET    | `/api/shop` | Get shop profile    |
| POST   | `/api/shop` | Create shop profile |
| PUT    | `/api/shop` | Update shop profile |

### Income

| Method | Endpoint          | Description               |
| ------ | ----------------- | ------------------------- |
| GET    | `/api/income`     | List sales (with filters) |
| POST   | `/api/income`     | Record new sale           |
| GET    | `/api/income/:id` | Get single sale           |
| PUT    | `/api/income/:id` | Update sale               |
| DELETE | `/api/income/:id` | Delete sale               |

### Expenses

| Method | Endpoint            | Description                  |
| ------ | ------------------- | ---------------------------- |
| GET    | `/api/expenses`     | List expenses (with filters) |
| POST   | `/api/expenses`     | Add expense                  |
| PUT    | `/api/expenses/:id` | Update expense               |
| DELETE | `/api/expenses/:id` | Delete expense               |

### Reports

| Method | Endpoint                                 | Description                  |
| ------ | ---------------------------------------- | ---------------------------- |
| GET    | `/api/reports/dashboard`                 | Dashboard stats + chart data |
| GET    | `/api/reports/monthly?month=1&year=2024` | Monthly P&L report           |
| GET    | `/api/reports/gst?month=1&year=2024`     | GST filing report            |

---

## ☁️ Deployment

### Option A — Vercel (Frontend) + Render (Backend)

#### Backend → Render.com (Free)

1. Push the `backend/` folder to a GitHub repo
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node server.js`
6. Add Environment Variables:
   - `MONGODB_URI` → your MongoDB Atlas connection string
   - `JWT_SECRET` → a strong random string
   - `FRONTEND_URL` → your Vercel URL (add after step below)
   - `NODE_ENV` → `production`

#### Frontend → Vercel.com (Free)

1. Push the `frontend/` folder to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Connect your GitHub repo
4. Set **Root Directory** to `frontend`
5. Add Environment Variable:
   - `VITE_API_URL` → your Render backend URL
6. Update `frontend/src/api/index.js` baseURL to use `import.meta.env.VITE_API_URL`

---

### Option B — Local Server (LAN / Intranet)

Run both backend and frontend on the same machine. Access from any device on the same WiFi:

```bash
# Backend — listens on all network interfaces
# In server.js, app.listen is already set to use PORT env var
# Your local IP (e.g., 192.168.1.10:5000)

# Frontend — expose to LAN
npm run dev -- --host
# Access at: http://192.168.1.10:5173
```

---

## 💡 GST Notes (India)

- **Fresh fruits** are generally **exempt (0% GST)** or **5% GST** depending on packing
- GST is split equally as **CGST + SGST** for intra-state sales
- **GSTR-1** filing due: **11th** of next month
- **GSTR-3B** filing due: **20th** of next month
- Input Tax Credit (ITC) can be claimed on purchases where you paid GST

> ⚠️ Always consult a Chartered Accountant (CA) for official GST filing.

---

## 🛠️ Tech Stack

| Layer        | Technology                   |
| ------------ | ---------------------------- |
| Frontend     | React 18, Vite, Tailwind CSS |
| Charts       | Recharts                     |
| Forms        | React Hook Form              |
| Icons        | Lucide React                 |
| PDF Export   | jsPDF + jspdf-autotable      |
| Excel Export | SheetJS (xlsx)               |
| Backend      | Node.js, Express.js          |
| Database     | MongoDB + Mongoose           |
| Auth         | JWT (JSON Web Tokens)        |
| Password     | bcryptjs                     |

---

## 🤝 Contributing

Contributions are welcome! Please open an issue or pull request.

---

## 📄 License

MIT License — free for personal and commercial use.

---

_Built with ❤️ for Indian fruit shop owners_

> > > > > > > 9fd18445 (version 1)
