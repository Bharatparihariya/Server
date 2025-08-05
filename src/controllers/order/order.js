import { Customer, DeliveryPartner } from "../../models/user.js";
import { Order } from "../../models/order.js";
import { Branch } from "../../models/branch.js";
export const createOrder = async (req, res) => {
  try {
    const { userId } = req.user;
    const { items, branch, totalPrice } = req.body;

    const customerData = await Customer.findById(userId);
    const branchData = await Branch.findById(branch);

    if (!customerData) {
      return res.status(404).send({ message: "Customer Not Found" });
    }

    const newOrder = new Order({
      customer: userId,
      items: items.map((item) => ({
        id: item.id,
        item: item.item,
        count: item.count,
      })),
      branch,
      totalPrice,
      deliveryLocation: {
        latitude: customerData.liveLocation.latitude,
        longitude: customerData.liveLocation.longitude,
        address: customerData.address || "No address available",
      },
      pickupLocation: {
        latitude: branchData.location.latitude,
        longitude: branchData.location.longitude,
        address: branchData.address || "No address available",
      },
    });

    const saveOrder = await newOrder.save();
    return res
      .status(201)
      .send({ message: "Order Created Successfully", saveOrder });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};

export const confirmOrder = async (req, res) => {
  try {
    const { userId } = req.user;
    const { orderId } = req.params;
    const { deliveryLocation } = req.body;

    const deliveryPerson = await DeliveryPartner.findById(userId);
    if (!deliveryPerson) {
      return res.status(404).send({ message: "Delivery Person Not Found" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).send({ message: "Order Not Found" });
    }
    if (order.status !== "available") {
      return res.status(400).send({ message: "Order is not available" });
    }
    order.status = "confirmed";
    order.deliveryPartner = userId;
    order.deliveryPersonLocation = {
      latitude: deliveryLocation.latitude,
      longitude: deliveryLocation.longitude,
      address: deliveryLocation.address || "No address available",
    };
    req.server.io.to(orderId).emit("orderConfirmed", order);
    await order.save();
    return res
      .status(200)
      .send({ message: "Order Confirmed Successfully", order });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, deliveryPersonLocation } = req.body;
    const { userId } = req.user;

    const deliveryPerson = await DeliveryPartner.findById(userId);
    if (!deliveryPerson) {
      return res.status(404).send({ message: "Delivery Person Not Found" });
    }
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).send({ message: "Order Not Found" });
    }

    if (["canceled", "delivered"].includes(status)) {
      return res.status(400).send({ message: "Order cannot be updated" });
    }

    if (order.deliveryPartner.toString() !== userId) {
      return res
        .status(400)
        .send({ message: "You are not authorized to update this order" });
    }

    order.status = status;
    order.deliveryPersonLocation = deliveryPersonLocation;
    await order.save();

    req.server.io.to(orderId).emit("LiveTrackingUpdates", order);
    return res
      .status(200)
      .send({ message: "Order Updated Successfully", order });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    const { status, customerId, deliveryPartnerId, branchId } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }
    if (customerId) {
      query.customer = customerId;
    }
    if (deliveryPartnerId) {
      query.deliveryPartner = deliveryPartnerId;
      query.branch = branchId;
    }

    const orders = await Order.find(query).populate(
      "customer branch items.item deliveryPartner"
    );
    return res
      .status(200)
      .send({ message: "Orders Fetched Successfully", orders });
  } catch (error) {
    return res.status(500).send({ message: "Error fetching orders", error });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).populate(
      "customer branch items.item deliveryPartner"
    );
    if (!order) {
      return res.status(404).send({ message: "Order Not Found" });
    }
    return res
      .status(200)
      .send({ message: "Order Fetched Successfully", order });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};
