import axiosService from "./axiosService";
import { createOrder, payOrder } from "./orderApi";

jest.mock("./axiosService", () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

afterEach(() => jest.resetAllMocks());

test("creates an order using the backend's variant format", async () => {
  const response = {
    order: { _id: "id", status: "pending_payment" },
    payment: { token: "token" },
  };
  axiosService.post.mockResolvedValue({ data: response });
  await expect(createOrder([{ id: "pizza", size: 30, type: 0, count: 2 }])).resolves.toEqual(response);
  expect(axiosService.post).toHaveBeenCalledWith("/orders", {
    items: [{ pizzaId: "pizza", size: 30, type: "thin", count: 2 }],
  });
});

test("sends the payment token and rejects invalid responses", async () => {
  axiosService.post.mockResolvedValueOnce({ data: { order: { _id: "id", status: "paid" } } });
  await expect(payOrder("id", "token", "success")).resolves.toMatchObject({ status: "paid" });
  expect(axiosService.post).toHaveBeenCalledWith("/orders/id/fake-pay", {
    token: "token",
    result: "success",
  });
  axiosService.post.mockResolvedValueOnce({ data: { order: { _id: "id", status: "pending_payment" } } });
  await expect(payOrder("id", "token", "fail")).rejects.toThrow();
});
