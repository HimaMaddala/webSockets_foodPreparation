import express from "express";
import { supabase } from "../config/supabase.js";
import {
  createOrder,
  updateOrderStatus
} from "../services/order.service.js";

const router = express.Router();

// Create order
router.post("/", async (req, res) => {
  const { userId, itemId } = req.body;
  const order = await createOrder(userId, itemId);
  res.json(order);
});

// Update status
router.post("/:id/status", async (req, res) => {
  try {
    await updateOrderStatus(req.params.id, req.body.status);
    res.send("Updated");
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// Get orders for a user with latest status
router.get("/user/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;

    // 1️⃣ Get orders
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;

    const result = [];

    // 2️⃣ Get latest status per order
    for (const order of orders) {
      const { data: statusData } = await supabase
        .from("order_status") // ⚠️ ensure correct table name
        .select("*")
        .eq("order_id", order.order_id)
        .order("timestamp", { ascending: false })
        .limit(1);

      result.push({
        ...order,
        status: statusData?.[0]?.status || "CREATED"
      });
    }

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching orders");
  }

  router.get("/", async (req, res) => {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      order_id,
      item_id,
      user_id,
      order_status(status)
    `)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json(error);

  const formatted = data.map(o => ({
    ...o,
    status: o.order_status?.length
      ? o.order_status[o.order_status.length - 1].status
      : null
  }));

  res.json(formatted);
});
});

export default router;