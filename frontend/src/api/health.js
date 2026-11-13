import axiosInstance from "./axiosInstance";

export const getHealth = async () => {
  const { data } = await axiosInstance.get("/health");
  return data;
};
