import Sale from "../models/Sale.model.js";
import Wallet from "../models/Wallet.model.js";
import Payout from "../models/Payout.model.js";
import Transaction from "../models/Transaction.model.js";


export const advancePayout = async (saleId) => {
  const sale = await Sale.findById(saleId);

  if (!sale) {
    throw new Error("Sale not found");
  }

  if (sale.advancePaid) {
    throw new Error("Advance already paid");
  }

  const advanceAmount = sale.earning * 0.10;

  // Create payout
  await Payout.create({
    user: sale.user,
    sale: sale._id,
    amount: advanceAmount,
    type: "ADVANCE",
    status: "SUCCESS",
    processedAt: new Date()
  });

  // Update wallet
  await Wallet.findOneAndUpdate(
    { user: sale.user },
    {
      $inc: {
        pendingBalance: -advanceAmount,
        withdrawableBalance: advanceAmount,
        totalAdvancePaid: advanceAmount
      }
    }
  );

  // Save transaction
  await Transaction.create({
    user: sale.user,
    type: "ADVANCE_PAYOUT",
    amount: advanceAmount,
    description: "10% Advance Payout",
    referenceId: sale._id
  });

  sale.advancePaid = true;
  sale.advanceAmount = advanceAmount;

  await sale.save();

  return sale;
};
export const getAllPayouts = async () => {
  return await Payout.find()
    .populate("user", "name email")
    .populate("sale");
};