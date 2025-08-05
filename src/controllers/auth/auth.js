import { Customer, DeliveryPartner } from "../../models/user.js";
import jwt from "jsonwebtoken";

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "1d",
    }
  );

  const refreshToken = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "7d",
    }
  );

  return { accessToken, refreshToken };
};

export const loginCustomer = async (req, res) => {
  try {
    const { phone } = req.body;
    let customer = await Customer.findOne({ phone });
    if (!customer) {
      customer = new Customer({
        phone,
        role: "Customer",
        isActivated: true,
      });
      await customer.save();
    }
    const { accessToken, refreshToken } = generateTokens(customer);
    return res.status(200).send({
      message: "Login Successful",
      accessToken,
      refreshToken,
      customer,
    });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};

export const loginDeliveryPartner = async (req, res) => {
  try {
    const { email, password } = req.body;
    const deliveryPartner = await DeliveryPartner.findOne({ email });
    if (!deliveryPartner) {
      return res.status(404).send({ message: "Delivery Partner Not Found" });
    }
    const isPasswordValid = await deliveryPartner.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).send({ message: "Invalid Password" });
    }
    const { accessToken, refreshToken } = generateTokens(deliveryPartner);
    return res.status(200).send({
      message: "Login Successful",
      accessToken,
      refreshToken,
      deliveryPartner,
    });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};

export const refreshToken = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(401).send({ message: "Refresh Token Not Found" });
  }
  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    let user;
    if (decoded.role === "Customer") {
      user = await Customer.findById(decoded.userId);
    } else if (decoded.role === "DeliveryPartner") {
      user = await DeliveryPartner.findById(decoded.userId);
    } else {
      return res.status(404).send({ message: "Invalid Role" });
    }
    if (!user) {
      return res.status(404).send({ message: "User Not Found" });
    }
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    return res.status(200).send({
      message: "Token Refreshed Successfully",
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};

export const fethUser = async (req, res) => {
  try {
    const { userId, role } = req.user;
    let user;
    if (role === "Customer") {
      user = await Customer.findById(userId);
    } else if (role === "DeliveryPartner") {
      user = await DeliveryPartner.findById(userId);
    } else {
      return res.status(404).send({ message: "Invalid Role" });
    }
    if (!user) {
      return res.status(404).send({ message: "User Not Found" });
    }
    return res.status(200).send({ message: "User Fetched Successfully", user });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};
