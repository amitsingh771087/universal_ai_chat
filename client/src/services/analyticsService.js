import api from "./api.js";

export async function fetchDashboardSummary() {
  const { data } = await api.get("/analytics/dashboard");
  return data.data;
}

export async function fetchRevenueByMonth() {
  const { data } = await api.get("/analytics/revenue-by-month");
  return data.data;
}

export async function fetchOrdersByCity() {
  const { data } = await api.get("/analytics/orders-by-city");
  return data.data;
}

export async function fetchOrdersByStatus() {
  const { data } = await api.get("/analytics/orders-by-status");
  return data.data;
}

export async function fetchTopProducts(limit = 5) {
  const { data } = await api.get(`/analytics/top-products?limit=${limit}`);
  return data.data;
}
