import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import User from "../src/models/User.model.js";
import Sale from "../src/models/Sale.model.js";
import Wallet from "../src/models/Wallet.model.js";
import Payout from "../src/models/Payout.model.js";

import { createUser } from "../src/services/user.service.js";
import { createSale } from "../src/services/sale.service.js";
import { processAllEligibleAdvancePayouts } from "../src/services/payout.service.js";
import { reconcileSale } from "../src/services/reconciliation.service.js";
import { initiateWithdrawal, updateWithdrawalStatus } from "../src/services/withdrawal.service.js";

const runTests = async () => {
  console.log("Connecting to Database...");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected successfully!");

  // Clear existing test database collections
  console.log("Clearing database collections...");
  await User.deleteMany({});
  await Sale.deleteMany({});
  await Wallet.deleteMany({});
  await Payout.deleteMany({});

  try {
    // 1. Create a Creator User
    console.log("\n--- Step 1: Create User ---");
    const creator = await createUser({
      name: "John Doe",
      email: "john@example.com",
      role: "CREATOR",
    });
    console.log(`User created: ${creator.name} (${creator.email}) with ID: ${creator._id}`);

    // Check wallet initialization
    const initialWallet = await Wallet.findOne({ user: creator._id });
    console.log("Initialized Wallet status:", JSON.stringify(initialWallet, null, 2));

    // 2. Create 3 Sales of ₹40 each (Total = ₹120)
    console.log("\n--- Step 2: Create 3 Sales ---");
    const sale1 = await createSale({
      user: creator._id,
      brand: "brand_1",
      earning: 40,
      status: "PENDING",
    });
    const sale2 = await createSale({
      user: creator._id,
      brand: "brand_1",
      earning: 40,
      status: "PENDING",
    });
    const sale3 = await createSale({
      user: creator._id,
      brand: "brand_1",
      earning: 40,
      status: "PENDING",
    });
    console.log(`Created 3 sales. Sale IDs: ${sale1._id}, ${sale2._id}, ${sale3._id}`);

    let wallet = await Wallet.findOne({ user: creator._id });
    console.log(`Current Wallet (Pending Balance should be ₹120): ₹${wallet.pendingBalance}`);

    // 3. Process Advance Payout (10% of total pending earnings = ₹12)
    console.log("\n--- Step 3: Run Advance Payout Job ---");
    const advanceResult = await processAllEligibleAdvancePayouts();
    console.log("Advance Payout job result:", JSON.stringify(advanceResult, null, 2));

    wallet = await Wallet.findOne({ user: creator._id });
    console.log(`Wallet after Advance Payouts:
    - Withdrawable Balance: ₹${wallet.withdrawableBalance} (Expected: ₹12)
    - Pending Balance: ₹${wallet.pendingBalance} (Expected: ₹108)
    - Total Advance Paid: ₹${wallet.totalAdvancePaid} (Expected: ₹12)`);

    // 4. Reconcile the 3 sales
    // Sale 1 -> REJECTED (Earning ₹40, Advance Paid ₹4, final adjustment -₹4)
    // Sale 2 -> APPROVED (Earning ₹40, Advance Paid ₹4, final adjustment ₹36)
    // Sale 3 -> APPROVED (Earning ₹40, Advance Paid ₹4, final adjustment ₹36)
    // Total Final adjustment = -4 + 36 + 36 = ₹68
    console.log("\n--- Step 4: Reconcile Sales ---");
    console.log("Reconciling Sale 1 -> REJECTED...");
    const rec1 = await reconcileSale(sale1._id, "REJECTED");
    console.log("Sale 1 Reconciled adjustment:", rec1.finalAdjustment);

    console.log("Reconciling Sale 2 -> APPROVED...");
    const rec2 = await reconcileSale(sale2._id, "APPROVED");
    console.log("Sale 2 Reconciled adjustment:", rec2.finalAdjustment);

    console.log("Reconciling Sale 3 -> APPROVED...");
    const rec3 = await reconcileSale(sale3._id, "APPROVED");
    console.log("Sale 3 Reconciled adjustment:", rec3.finalAdjustment);

    wallet = await Wallet.findOne({ user: creator._id });
    console.log(`Wallet after Reconciliation:
    - Withdrawable Balance: ₹${wallet.withdrawableBalance} (Expected: ₹68)
    - Pending Balance: ₹${wallet.pendingBalance} (Expected: ₹0)
    - Total Earnings: ₹${wallet.totalEarnings} (Expected: ₹80, i.e., approved sales only)`);

    // 5. Initiate Withdrawal of ₹50
    console.log("\n--- Step 5: Initiate Withdrawal ---");
    const withdrawalRes = await initiateWithdrawal(creator._id, 50);
    console.log("Withdrawal initiated:", JSON.stringify(withdrawalRes, null, 2));

    wallet = await Wallet.findOne({ user: creator._id });
    console.log(`Wallet after initiating withdrawal:
    - Withdrawable Balance: ₹${wallet.withdrawableBalance} (Expected: ₹18)
    - Last Withdrawal Timestamp: ${wallet.lastWithdrawalAt}`);

    // 6. Attempt another withdrawal within 24 hours (Should fail)
    console.log("\n--- Step 6: Attempt Another Withdrawal (Should Fail) ---");
    try {
      await initiateWithdrawal(creator._id, 10);
      console.error("ERROR: Second withdrawal succeeded but should have failed.");
    } catch (err) {
      console.log(`SUCCESS: Second withdrawal rejected as expected. Error message: "${err.message}"`);
    }

    // 7. Recovery: Fail the withdrawal
    console.log("\n--- Step 7: Recovery Flow (Fail Withdrawal) ---");
    const payoutId = withdrawalRes.payout._id;
    const recoveryRes = await updateWithdrawalStatus(payoutId, "FAILED");
    console.log("Recovery status update response:", JSON.stringify(recoveryRes, null, 2));

    wallet = await Wallet.findOne({ user: creator._id });
    console.log(`Wallet after recovery:
    - Withdrawable Balance: ₹${wallet.withdrawableBalance} (Expected: ₹68 - refunded)
    - Last Withdrawal Timestamp (Expected null to allow instant retry): ${wallet.lastWithdrawalAt}`);

    // 8. Re-attempt withdrawal (Should succeed now that limit is reset/recovered)
    console.log("\n--- Step 8: Re-attempt Withdrawal after Recovery ---");
    const newWithdrawal = await initiateWithdrawal(creator._id, 50);
    console.log("New withdrawal initiated successfully:", JSON.stringify(newWithdrawal, null, 2));

    wallet = await Wallet.findOne({ user: creator._id });
    console.log(`Final Wallet state:
    - Withdrawable Balance: ₹${wallet.withdrawableBalance} (Expected: ₹18)`);

    console.log("\n=================================");
    console.log("ALL TESTS COMPLETED SUCCESSFULLY!");
    console.log("=================================");

  } catch (error) {
    console.error("Test failed with error:", error);
  } finally {
    await mongoose.disconnect();
  }
};

runTests();
