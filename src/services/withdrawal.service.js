import Wallet from "../models/Wallet.model.js";
import Withdrawal from "../models/Withdrawal.model.js";
import Transaction from "../models/Transaction.model.js";

export const withdrawMoney = async (userId, amount) => {
    const wallet = await Wallet.findOne({ user: userId });

    if (!wallet) {
        throw new Error("Wallet not found");
    }

    if (wallet.withdrawableBalance < amount) {
        throw new Error("Insufficient balance");
    }

    if (
        wallet.lastWithdrawalAt &&
        Date.now() - wallet.lastWithdrawalAt.getTime() < 24 * 60 * 60 * 1000
    ) {
        throw new Error("Withdrawal allowed only once every 24 hours");
    }

    wallet.withdrawableBalance -= amount;
    wallet.lastWithdrawalAt = new Date();
    await wallet.save();

    const withdrawal = await Withdrawal.create({
        user: userId,
        amount,
        status: "PENDING",
        completedAt: null,
    });

    await Transaction.create({
        user: userId,
        type: "WITHDRAWAL",
        amount,
        description: "Wallet Withdrawal Request",
        referenceId: withdrawal._id,
    });

    return withdrawal;
};

export const updateWithdrawalStatus = async (withdrawalId, status) => {
    if (!["SUCCESS", "FAILED"].includes(status)) {
        throw new Error("Invalid status");
    }

    const withdrawal = await Withdrawal.findById(withdrawalId);
    if (!withdrawal) {
        throw new Error("Withdrawal not found");
    }

    if (withdrawal.status !== "PENDING") {
        throw new Error(`Withdrawal already processed with status: ${withdrawal.status}`);
    }

    const wallet = await Wallet.findOne({ user: withdrawal.user });
    if (!wallet) {
        throw new Error("Wallet not found");
    }

    withdrawal.status = status;
    
    if (status === "SUCCESS") {
        withdrawal.completedAt = new Date();
    } else if (status === "FAILED") {
        // Recovery Flow:
        // 1. Credit the failed payout amount back into the user's withdrawable balance
        wallet.withdrawableBalance += withdrawal.amount;
        
        // 2. Allow the user to initiate another withdrawal for that amount (reset lastWithdrawalAt)
        wallet.lastWithdrawalAt = null;
        await wallet.save();

        await Transaction.create({
            user: withdrawal.user,
            type: "FAILED_WITHDRAWAL_REFUND",
            amount: withdrawal.amount,
            description: "Refund for failed withdrawal",
            referenceId: withdrawal._id,
        });
    }

    await withdrawal.save();
    return withdrawal;
};