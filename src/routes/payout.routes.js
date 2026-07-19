import express from "express";
import {
  advancePayout,
  getAllPayouts,
} from "../controllers/payout.controller.js";

const router = express.Router();

router.post("/advance/:saleId", advancePayout);
router.get("/", getAllPayouts);

export default router;