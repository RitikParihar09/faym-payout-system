import * as saleService from "../services/sale.service.js";

export const createSale = async (req, res) => {
  try {
    const sale = await saleService.createSale(req.body);

    res.status(201).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const reconcileSale = async (req, res) => {
  try {
    const sale = await saleService.reconcileSale(
      req.params.saleId,
      req.body.status
    );

    res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};