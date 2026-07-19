# Low-Level Design (LLD)

# User Payout Management System

## 1. Problem Statement

The User Payout Management System is designed to manage affiliate earnings and user payouts. Every sale initially enters the system with a **Pending** status. Eligible pending sales receive an **Advance Payout** equal to **10% of the sale earnings**. Later, an administrator reconciles each sale as **Approved** or **Rejected**, after which the system calculates the final payout while considering any advance already paid.

The system also supports user withdrawals with a **24-hour withdrawal restriction** and handles failed payout recovery by crediting the failed amount back to the user's wallet.

---

# 2. Functional Requirements

- Create Users
- Create Sales
- Generate Advance Payout (10%)
- Prevent duplicate advance payouts
- Reconcile Sales
- Calculate Final Payout
- Adjust rejected sales
- Wallet Management
- Withdraw Funds
- Restrict withdrawals to one per 24 hours
- Maintain Transaction History
- Maintain Payout History
- Handle Failed Payout Recovery

---

# 3. System Architecture

```
                Client
                   │
                   ▼
              Express Routes
                   │
                   ▼
             Controllers
                   │
                   ▼
               Services
                   │
                   ▼
             Mongoose Models
                   │
                   ▼
               MongoDB
```

The application follows a layered architecture where each layer has a single responsibility.

---

# 4. Database Schema

The system consists of six collections:

- Users
- Wallets
- Sales
- Payouts
- Withdrawals
- Transactions

## Database Relationship Diagram

![Database Design](databaseDesign.png)


# 5. Class Design (Equivalent)

Since JavaScript does not use traditional classes for every component, the project follows a layered architecture.

## Route Layer

Responsible for defining API endpoints.

## Controller Layer

Receives HTTP requests and validates input before calling the service layer.

## Service Layer

Contains all business logic including:

- Advance payout
- Final payout calculation
- Wallet updates
- Withdrawal validation
- Transaction creation

## Model Layer

Represents MongoDB collections using Mongoose schemas.

---

# 6. Business Workflow

## User Creation

User Created
↓

Wallet Created

---

## Sale Creation

Sale Created
↓

Pending Balance Updated

---

## Advance Payout

Pending Sale
↓

Eligible?
↓

Calculate 10%
↓

Create Payout
↓

Update Wallet
↓

Create Transaction

---

## Sale Reconciliation

### Approved Sale

Sale Approved
↓

Remaining Amount = Earnings - Advance
↓

Wallet Updated
↓

Final Payout Created
↓

Transaction Created

### Rejected Sale

Sale Rejected
↓

Advance Deducted
↓

Adjustment Payout
↓

Transaction Created

---

## Withdrawal

User Requests Withdrawal
↓

Balance Check
↓

24-Hour Validation
↓

Create Withdrawal
↓

Deduct Wallet Balance
↓

Transaction Created

---

## Failed Payout Recovery

Withdrawal Failed
↓

Credit Amount Back
↓

Wallet Updated
↓

Refund Transaction Created

---

# 7. API Endpoints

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

# 8. Edge Cases & Failure Scenarios

- User not found
- Wallet not found
- Sale not found
- Duplicate advance payout prevented
- Sale already reconciled
- Invalid reconciliation status
- Insufficient wallet balance
- Multiple withdrawals within 24 hours are blocked
- Database failures handled using try-catch
- Failed payouts are refunded back to the wallet

---

# 9. Design Decisions

- MongoDB was chosen for flexible schema management.
- Wallet is stored separately to simplify balance calculations.
- Business logic is placed inside the Service layer to keep controllers clean.
- Transactions are stored independently for complete audit history.
- Separate Payout collection allows tracking of Advance, Final and Adjustment payouts.

---

# 10. Trade-offs

- Authentication and authorization were excluded because they were outside the assignment scope.
- Background jobs and message queues were not implemented to keep the solution simple.
- A single MongoDB database was used instead of a distributed architecture.
- The design prioritizes readability and maintainability over optimization for very large-scale deployments.

---

# 11. Future Improvements

- JWT Authentication
- Redis Caching
- BullMQ Background Jobs
- Notification Service
- Admin Dashboard
- Analytics & Reporting
- Microservice Architecture
