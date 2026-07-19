import express from "express";
import { withdrawMoney, updateWithdrawalStatus } from "../controllers/withdrawal.controller.js";

const router = express.Router();

router.post("/", withdrawMoney);
router.put("/:withdrawalId/status", updateWithdrawalStatus);

export default router;