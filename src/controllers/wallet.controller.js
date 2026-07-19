import * as walletService from "../services/wallet.service.js";

export const getWallet = async (req, res) => {
  try {
    const wallet = await walletService.getWallet(req.params.userId);

    res.status(200).json({
      success: true,
      data: wallet,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};