import * as withdrawalService from "../services/withdrawal.service.js";

export const withdrawMoney = async (req, res) => {
    try {
        const withdrawal = await withdrawalService.withdrawMoney(
            req.body.userId,
            req.body.amount
        );

        res.status(200).json({
            success: true,
            data: withdrawal,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const updateWithdrawalStatus = async (req, res) => {
    try {
        const withdrawal = await withdrawalService.updateWithdrawalStatus(
            req.params.withdrawalId,
            req.body.status
        );

        res.status(200).json({
            success: true,
            data: withdrawal,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};