const sizeMultipliers = [1, 1.2, 1.45];

export const getPizzaVariantPrice = (
  basePrice,
  sizeIndex,
  variants,
  activeType,
  activeSize
) => {
  const variant = variants?.find(
    (item) => item.size === activeSize && item.type === activeType
  );
  if (variant) {
    return Number(variant.price);
  }

  const multiplier = sizeMultipliers[sizeIndex] || 1;
  return Math.round(Number(basePrice) * multiplier);
};

