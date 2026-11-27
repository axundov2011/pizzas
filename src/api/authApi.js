import axiosService from "./axiosService";

export const register = async (form) =>
  (await axiosService.post("/auth/register", form)).data;

export const login = async (form) =>
  (await axiosService.post("/auth/login", form)).data;

export const getCurrentUser = async () =>
  (await axiosService.get("/auth/me")).data.user;

export const saveCard = async (card) =>
  (await axiosService.put("/users/me/card", card)).data.user;
