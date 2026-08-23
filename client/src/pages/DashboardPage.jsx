import { useEffect, useState } from "react";
import MetricCard from "../components/Cards/MetricCard.jsx";
import ChartRenderer from "../components/Charts/ChartRenderer.jsx";
import DataTable from "../components/Tables/DataTable.jsx";
import Loading from "../components/Layout/Loading.jsx";
import ErrorState from "../components/Layout/ErrorState.jsx";
import { formatCurrency } from "../utils/format.js";
import {
  fetchDashboardSummary,
  fetchRevenueByMonth,
  fetchOrdersByCity,
  fetchOrdersByStatus,
  fetchTopProducts,
} from "../services/analyticsService.js";

export default function DashboardPage() {
  const [state, setState] = useState({ loading: true, error: null, data: null });

  async function load() {
    setState({ loading: true, error: null, data: null });
    try {
      const [summary, revenueByMonth, ordersByCity, ordersByStatus, topProducts] = await Promise.all([
        fetchDashboardSummary(),
        fetchRevenueByMonth(),
        fetchOrdersByCity(),
        fetchOrdersByStatus(),
        fetchTopProducts(5),
      ]);
      setState({ loading: false, error: null, data: { summary, revenueByMonth, ordersByCity, ordersByStatus, topProducts } });
    } catch (err) {
      setState({ loading: false, error: err.response?.data?.message || err.message, data: null });
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (state.loading) return <Loading label="Loading dashboard..." />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const { summary, revenueByMonth, ordersByCity, ordersByStatus, topProducts } = state.data;

  return (
    <div className="h-full overflow-y-auto px-4 py-6 sm:px-8">
      <h1 className="font-display text-xl font-semibold text-text">Dashboard</h1>
      <p className="mt-1 text-sm text-text-muted">A quick operational view — the chat is still the main product.</p>

      <div className="mt-5 flex flex-wrap gap-4">
        <MetricCard title="Total Revenue" value={formatCurrency(summary.totalRevenue)} />
        <MetricCard title="Orders This Month" value={summary.ordersThisMonth} />
        <MetricCard title="Low Stock Products" value={summary.lowStockCount} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartRenderer responseType="line_chart" title="Revenue by Month" data={revenueByMonth} />
        <ChartRenderer responseType="bar_chart" title="Orders by City" data={ordersByCity} />
        <ChartRenderer responseType="pie_chart" title="Orders by Status" data={ordersByStatus} />
        <div>
          <div className="mb-3 text-sm font-medium text-text-muted">Top Products</div>
          <DataTable rows={topProducts} title="By revenue" />
        </div>
      </div>
    </div>
  );
}
