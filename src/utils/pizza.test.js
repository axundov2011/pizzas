import { getPizzaVariantPrice } from "./pizza";

describe("getPizzaVariantPrice", () => {
  it("calculates the displayed price for each size position", () => {
    expect(getPizzaVariantPrice(500, 0)).toBe(500);
    expect(getPizzaVariantPrice(500, 1)).toBe(600);
    expect(getPizzaVariantPrice(500, 2)).toBe(725);
  });

  it("falls back to the base price for an unknown size", () => {
    expect(getPizzaVariantPrice(500, 99)).toBe(500);
  });
});

