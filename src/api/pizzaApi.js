import axiosService from "./axiosService";

const typeIds = {
  thin: 0,
  traditional: 1,
};

export const normalizePizza = (pizza) => {
  const variants = (pizza.variants || []).map((variant) => ({
    ...variant,
    type: typeIds[variant.type] ?? variant.type,
  }));
  const sizes = [...new Set(variants.map((variant) => variant.size))];
  const types = [...new Set(variants.map((variant) => variant.type))];

  return {
    ...pizza,
    id: pizza._id || pizza.id,
    title: pizza.name || pizza.title,
    price: pizza.price ?? variants[0]?.price ?? 0,
    sizes: sizes.length ? sizes : pizza.sizes || [],
    types: types.length ? types : pizza.types || [],
    variants,
  };
};

export const getPizzas = async ({
  currentPage,
  categoryId,
  sortProperty,
  searchValue,
}) => {
  const params = new URLSearchParams({
    sortBy: sortProperty.replace("-", "") === "title"
      ? "name"
      : sortProperty.replace("-", ""),
    order: sortProperty.startsWith("-") ? "asc" : "desc",
    page: String(currentPage),
    limit: "4",
  });

  if (categoryId) {
    params.set("category", String(categoryId));
  }
  if (searchValue.trim()) {
    params.set("search", searchValue.trim());
  }

  const { data } = await axiosService.get("/pizzas", { params });

  return {
    items: (data.pizzas || []).map(normalizePizza),
    totalPages: data.totalPages || 0,
  };
};

export const getPizzaById = async (id) => {
  const { data } = await axiosService.get(`/pizzas/${encodeURIComponent(id)}`);
  return normalizePizza(data);
};
