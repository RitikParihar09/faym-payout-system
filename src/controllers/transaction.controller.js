import * as transactionService from "../services/transaction.service.js";

export const getTransactions = async (req, res) => {
    try {
        const transactions = await transactionService.getTransactions(
            req.params.userId
        );

        res.status(200).json({
            success: true,
            data: transactions,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};