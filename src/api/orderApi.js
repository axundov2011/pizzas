import axiosService from "./axiosService";

const doughTypes = ["thin", "traditional"];

export const createOrder = async (items) => {
  const { data } = await axiosService.post("/orders", {
    items: items.map((item) => ({
      pizzaId: item.id,
      size: item.size,
      type: typeof item.type === "number" ? doughTypes[item.type] : item.type,
      count: item.count,
    })),
  });
  if (!data.order?._id || !data.payment?.token || data.order.status !== "pending_payment") {
    throw new Error("Invalid order response from server.");
  }
  return data;
};

export const payOrder = async (orderId, token, result) => {
  const { data } = await axiosService.post(
    `/orders/${encodeURIComponent(orderId)}/fake-pay`,
    { token, result }
  );
  if (data.order?._id !== orderId || !["paid", "failed"].includes(data.order.status)) {
    throw new Error("Invalid payment response from server.");
  }
  return data.order;
};
