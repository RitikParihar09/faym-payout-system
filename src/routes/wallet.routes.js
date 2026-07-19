import express from "express";
import { getWallet } from "../controllers/wallet.controller.js";

const router = express.Router();

router.get("/:userId", getWallet);

export default router;