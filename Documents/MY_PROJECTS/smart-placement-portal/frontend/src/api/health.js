import api from "./client";

export const getHealth = async () => {
  const { data } = await api.get("/health");
  return data;
};
