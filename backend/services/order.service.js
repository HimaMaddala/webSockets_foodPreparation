import { supabase } from "../config/supabase.js";
import { validTransitions } from "../utils/statusFlow.js";
import { sendToUser, broadcast } from "./websocket.service.js";

// Create Order
export const createOrder = async (userId, itemId) => {
  // get item price
  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("item_id", itemId)
    .single();

  const { data: order } = await supabase
    .from("orders")
    .insert([{
      user_id: userId,
      item_id: itemId,
      amount: item.price
    }])
    .select()
    .single();

  // insert status
  await supabase.from("order_status").insert([{
    order_id: order.order_id,
    status: "CREATED"
  }]);

  // notify restaurant (broadcast)
  broadcast({
    type: "NEW_ORDER",
    order
  });

  return order;
};

// Get latest status
export const getLatestStatus = async (orderId) => {
  const { data } = await supabase
    .from("order_status")
    .select("*")
    .eq("order_id", orderId)
    .order("timestamp", { ascending: false })
    .limit(1);

  return data[0]?.status;
};

// Update Status
export const updateOrderStatus = async (orderId, status) => {
  const currentStatus = await getLatestStatus(orderId);

  // validate
  if (validTransitions[currentStatus] &&
      !validTransitions[currentStatus].includes(status)) {
    throw new Error("Invalid state transition");
  }

  // insert new status
  await supabase.from("order_status").insert([{
    order_id: orderId,
    status
  }]);

  // get order
  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("order_id", orderId)
    .single();

  // notify user
  sendToUser(order.user_id, {
    type: "ORDER_UPDATE",
    orderId,
    status
  });

  // notify restaurant UI also
  broadcast({
    type: "ORDER_UPDATE",
    orderId,
    status
  });
};