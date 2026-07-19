import User from "../models/User.model.js";
import Wallet from "../models/Wallet.model.js";

export const createUser = async (userData) => {
  const existingUser = await User.findOne({ email: userData.email });

  if (existingUser) {
    throw new Error("User already exists");
  }

  const user = await User.create(userData);

  await Wallet.create({
    user: user._id,
  });

  return user;
};