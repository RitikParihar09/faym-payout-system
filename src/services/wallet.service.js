import Wallet from "../models/Wallet.model.js";

export const getWallet = async (userId) => {
    const wallet = await Wallet.findOne({ user: userId }).populate("user");

    if (!wallet) {
        throw new Error("Wallet not found");
    }

    return wallet;
};