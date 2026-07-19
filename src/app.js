import express from "express";
import userRoutes from "./routes/user.routes.js";
import saleRoutes from "./routes/sale.routes.js";
import payoutRoutes from "./routes/payout.routes.js";
import walletRoutes from "./routes/wallet.routes.js";
import withdrawalRoutes from "./routes/withdrawal.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Faym Payout Management API is running!",
  });
});

app.use("/api/users", userRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/payouts", payoutRoutes);
app.use("/api/wallets", walletRoutes);
app.use("/api/withdrawals", withdrawalRoutes);
app.use("/api/transactions", transactionRoutes);

export default app;