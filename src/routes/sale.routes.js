import express from "express";
import { createSale, reconcileSale } from "../controllers/sale.controller.js";

const router = express.Router();

router.post("/", createSale);

router.put("/:saleId/reconcile", reconcileSale);

export default router;