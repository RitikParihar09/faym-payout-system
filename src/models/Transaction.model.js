import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        type: {
            type: String,
            enum: [
                "ADVANCE_PAYOUT",
                "FINAL_PAYOUT",
                "ADJUSTMENT",
                "WITHDRAWAL",
                "FAILED_WITHDRAWAL_REFUND",
            ],
            required: true,
        },

        amount: {
            type: Number,
            required: true,
        },

        description: {
            type: String,
        },

        referenceId: {
            type: mongoose.Schema.Types.ObjectId,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Transaction", transactionSchema);