import axiosService from "./axiosService";
import { getPizzaById, getPizzas, normalizePizza } from "./pizzaApi";

jest.mock("./axiosService", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

describe("normalizePizza", () => {
  it("adapts backend pizza fields and variants to the UI shape", () => {
    const pizza = normalizePizza({
      _id: "pizza-id",
      name: "Pepperoni",
      imageUrl: "pepperoni.jpg",
      variants: [
        { size: 26, type: "thin", price: 395 },
        { size: 26, type: "traditional", price: 420 },
      ],
    });

    expect(pizza).toMatchObject({
      id: "pizza-id",
      title: "Pepperoni",
      price: 395,
      sizes: [26],
      types: [0, 1],
    });
    expect(pizza.variants).toEqual([
      { size: 26, type: 0, price: 395 },
      { size: 26, type: 1, price: 420 },
    ]);
  });
});

describe("pizza API", () => {
  afterEach(() => jest.clearAllMocks());

  it("sends filters to the backend and normalizes its paginated response", async () => {
    axiosService.get.mockResolvedValue({
      data: {
        pizzas: [{ _id: "pizza-1", name: "Pepperoni", variants: [] }],
        totalPages: 2,
      },
    });

    const result = await getPizzas({
      currentPage: 2,
      categoryId: 1,
      sortProperty: "-title",
      searchValue: " pep ",
    });

    expect(axiosService.get).toHaveBeenCalledWith(
      "/pizzas",
      expect.objectContaining({ params: expect.any(URLSearchParams) })
    );
    expect(axiosService.get.mock.calls[0][1].params.toString()).toBe(
      "sortBy=name&order=asc&page=2&limit=4&category=1&search=pep"
    );
    expect(result.totalPages).toBe(2);
    expect(result.items[0]).toMatchObject({ id: "pizza-1", title: "Pepperoni" });
  });

  it("requests a single pizza and propagates errors", async () => {
    axiosService.get.mockResolvedValueOnce({
      data: { _id: "pizza-1", name: "Pepperoni", variants: [] },
    });
    await expect(getPizzaById("pizza-1")).resolves.toMatchObject({
      id: "pizza-1",
    });
    expect(axiosService.get).toHaveBeenCalledWith("/pizzas/pizza-1");

    const error = new Error("Backend unavailable");
    axiosService.get.mockRejectedValueOnce(error);
    await expect(getPizzaById("pizza-1")).rejects.toThrow("Backend unavailable");
  });
});
