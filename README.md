# User Payout Management System - Low-Level Design (LLD) & Implementation

This repository contains a comprehensive Low-Level Design (LLD) and working implementation of a **User Payout Management System** designed for affiliate sales.

The system handles advance payouts for pending sales, reconciliation calculations for approved/rejected sales, withdrawal rate limits (24-hour restriction), and recovery flows for failed/cancelled/rejected withdrawals.

---

## 1. System Architecture & Low-Level Design (LLD)

### Database Schemas & Data Models

We use **MongoDB** with **Mongoose** to define four core entities:

#### A. User Model (`User.model.js`)
Represents the system users, categorized by roles.
```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, enum: ["CREATOR", "ADMIN"], default: "CREATOR" }
}
```

#### B. Wallet Model (`Wallet.model.js`)
Maintains real-time balance calculations for each user.
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  withdrawableBalance: { type: Number, default: 0 }, // May go negative on rejected adjustment
  pendingBalance: { type: Number, default: 0 },      // Sum of pending sales (excluding advance payouts)
  totalAdvancePaid: { type: Number, default: 0 },    // Cumulative advance payouts paid
  totalEarnings: { type: Number, default: 0 },       // Cumulative earnings from approved sales
  lastWithdrawalAt: { type: Date, default: null }    // Date of last withdrawal (to enforce rate limits)
}
```

#### C. Sale Model (`Sale.model.js`)
Represents an individual affiliate sale transaction.
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  brand: { type: String, required: true },
  earning: { type: Number, required: true },
  status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
  advancePaid: { type: Boolean, default: false },
  advanceAmount: { type: Number, default: 0 },
  isFinalSettled: { type: Boolean, default: false }
}
```

#### D. Payout Model (`Payout.model.js`)
Logs transaction histories (advance payouts, adjustments, and withdrawals).
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  sale: { type: mongoose.Schema.Types.ObjectId, ref: "Sale", required: false },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["ADVANCE", "FINAL", "ADJUSTMENT", "WITHDRAWAL"], required: true },
  status: { type: String, enum: ["PENDING", "SUCCESS", "FAILED", "CANCELLED", "REJECTED"], default: "PENDING" },
  processedAt: { type: Date }
}
```

---

## 2. API Endpoints

### User Endpoints
* **`POST /api/users`**: Creates a new user and automatically initializes their wallet.
  * *Request Body*: `{ "name": "John Doe", "email": "john@example.com", "role": "CREATOR" }`

### Sale Endpoints
* **`POST /api/sales`**: Creates a new sale with status `PENDING` and adds the earning amount to the user's `pendingBalance`.
  * *Request Body*: `{ "user": "<user_id>", "brand": "brand_1", "earning": 40 }`
* **`PUT /api/sales/reconcile/:saleId`**: Performs the reconciliation calculation.
  * *Request Body*: `{ "status": "APPROVED" }` or `{ "status": "REJECTED" }`

### Payout & Withdrawal Endpoints
* **`POST /api/payouts/advance/:saleId`**: Triggers a 10% advance payout for a specific sale.
* **`POST /api/payouts/advance-batch`**: Bulk job to trigger advance payouts for all eligible pending sales.
* **`POST /api/payouts/withdraw`**: Initiates a withdrawal of funds. Enforces the 24-hour rate limit.
  * *Request Body*: `{ "userId": "<user_id>", "amount": 50 }`
* **`PUT /api/payouts/withdraw/:payoutId/status`**: Updates the withdrawal status. If status is updated to `FAILED`, `CANCELLED`, or `REJECTED`, the recovery flow is automatically triggered to refund the wallet and release the 24-hour lock.
  * *Request Body*: `{ "status": "FAILED" }`

---

## 3. Design Decisions & Trade-Offs

1. **Transactional Integrity vs. Single-Instance Standalone Compatibility**:
   - *Design Choice*: We implemented a helper utility `runInTransaction` in `src/utils/transaction.js`. It tries executing queries in a mongoose transaction session. If it encounters a standalone server error (e.g. replica sets not configured on local environments), it automatically falls back to atomic non-transactional execution. This ensures seamless operation locally and in production.
2. **Handling Negative Balance Adjustments**:
   - *Design Choice*: If a sale is rejected after an advance has already been paid, the user has received money they are not entitled to. We remove the `min: 0` constraint on `withdrawableBalance` to allow a negative balance. This acts as a debt and is cleared automatically when subsequent sales are approved.
3. **Optimistic Withdrawal Rate Limit Reset**:
   - *Design Choice*: If a withdrawal transaction fails or is cancelled, the 24-hour limit is reset to allow immediate retry, ensuring users are not locked out due to technical payment provider issues.

---

## 4. Setup & Running Tests

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your MongoDB URI.
3. Run the automated flow test:
   ```bash
   node tests/test-flow.js
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
