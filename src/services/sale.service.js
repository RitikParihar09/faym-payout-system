import Sale from "../models/Sale.model.js";
import Wallet from "../models/Wallet.model.js";

export const createSale = async (saleData) => {
  // Create sale
  const sale = await Sale.create(saleData);

  // Update pending balance
  await Wallet.findOneAndUpdate(
    { user: sale.user },
    {
      $inc: {
        pendingBalance: sale.earning,
      },
    }
  );

  return sale;
};

export const reconcileSale = async (saleId, status) => {
  const sale = await Sale.findById(saleId);

  if (!sale) {
    throw new Error("Sale not found");
  }

  if (sale.isFinalSettled) {
    throw new Error("Sale already reconciled");
  }

  const wallet = await Wallet.findOne({ user: sale.user });

  if (!wallet) {
    throw new Error("Wallet not found");
  }

  if (status === "APPROVED") {
    const finalAmount = sale.earning - sale.advanceAmount;

    wallet.withdrawableBalance += finalAmount;
    wallet.totalEarnings += finalAmount;

    sale.status = "APPROVED";
    sale.finalAmount = finalAmount;
  } else if (status === "REJECTED") {
    wallet.withdrawableBalance -= sale.advanceAmount;

    sale.status = "REJECTED";
    sale.finalAmount = 0;
  } else {
    throw new Error("Invalid status");
  }

  sale.isFinalSettled = true;

  await wallet.save();
  await sale.save();

  return sale;
};