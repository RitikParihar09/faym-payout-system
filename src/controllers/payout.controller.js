import * as payoutService from "../services/payout.service.js";

export const advancePayout = async (req, res) => {
  try {

    const sale = await payoutService.advancePayout(req.params.saleId);

    res.status(200).json({
      success: true,
      data: sale
    });

  } catch (error) {

    res.status(400).json({
      success: false,
      message: error.message
    });

  }
};
export const getAllPayouts = async (req, res) => {
  try {
    const payouts = await payoutService.getAllPayouts();

    res.status(200).json({
      success: true,
      data: payouts,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};