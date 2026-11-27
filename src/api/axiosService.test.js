import axiosService from "./axiosService";

describe("axios service", () => {
  it("reports backend error messages", async () => {
    const adapter = () =>
      Promise.reject({ response: { status: 400, data: { message: "Invalid request" } } });

    await expect(axiosService.get("/pizzas", { adapter })).rejects.toThrow(
      "Invalid request"
    );
  });

  it("preserves network errors", async () => {
    const error = new Error("Network Error");
    const adapter = () => Promise.reject(error);

    await expect(axiosService.get("/pizzas", { adapter })).rejects.toBe(error);
  });

  it("preserves backend error codes for checkout redirects", async () => {
    const adapter = () => Promise.reject({
      response: { status: 403, data: { code: "CARD_REQUIRED", message: "Add card" } },
    });

    await expect(axiosService.get("/orders", { adapter })).rejects.toMatchObject({
      code: "CARD_REQUIRED", status: 403, message: "Add card",
    });
  });
});
