const sizeMultipliers = [1, 1.2, 1.45];

export const getPizzaVariantPrice = (basePrice, sizeIndex) => {
  const multiplier = sizeMultipliers[sizeIndex] || 1;
  return Math.round(Number(basePrice) * multiplier);
};

