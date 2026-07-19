# User Payout Management System

A backend system built using **Node.js, Express.js, MongoDB, and Mongoose** to manage affiliate user payouts. The system supports advance payouts, sale reconciliation, withdrawals, transaction history, and failed payout recovery.

---

# Features

- User Management
- Wallet Management
- Sale Management
- Advance Payout (10% of pending earnings)
- Final Payout Calculation
- Sale Reconciliation
- Withdrawal Management
- 24-Hour Withdrawal Restriction
- Transaction History
- Payout History
- Failed Payout Recovery

---

# Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript
- Postman

---

# Project Structure

```
User-Payout-Management-System/
│
├── docs/
│   ├── LLD.md
│   └── images/
│       └── database-schema.png
│
├── postman/
│   └── User-Payout-Management-System.postman_collection.json
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── jobs/
│   └── utils/
│
├── server.js
├── package.json
├── .env.example
└── README.md
```

---

# Installation

Clone the repository

```bash
git clone <repository-url>
```

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Run the project

```bash
npm run dev
```

---

# API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/users | Create User |
| POST | /api/sales | Create Sale |
| GET | /api/wallets/:userId | Get Wallet |
| POST | /api/payouts/advance/:saleId | Generate Advance Payout |
| PUT | /api/sales/:saleId/reconcile | Reconcile Sale |
| POST | /api/withdrawals | Withdraw Funds |
| GET | /api/transactions/:userId | Transaction History |
| GET | /api/payouts | Payout History |

---

# Business Rules

- Every pending sale receives a 10% advance payout.
- A sale can receive only one advance payout.
- Approved sales receive the remaining payout after deducting the advance.
- Rejected sales generate an adjustment equal to the advance paid.
- Users can withdraw funds only once every 24 hours.
- Failed payouts are credited back to the wallet.

---

# Documentation

Project documentation is available in:

```
docs/LLD.md
```

The database relationship diagram is available in:

```
docs/databaseDesign.png
```

---

# Postman Collection

The complete API collection is available in:

```
postman/User-Payout-Management-System.postman_collection.json
```

---




# Author

**Ritik Parihar**