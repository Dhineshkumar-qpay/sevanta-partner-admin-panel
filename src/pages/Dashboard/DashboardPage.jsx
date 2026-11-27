import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Bike,
  Users,
  Radio,
  IndianRupee,
  Wallet,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/StatCard';
import ChartCard from '../../components/ChartCard';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { DASHBOARD_CHARTS, LIVE_ACTIVITY_FEED } from '../../data/mockData';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';

export default function DashboardPage() {
  const { orders, partners, payouts } = useApp();
  const navigate = useNavigate();
  const [period, setPeriod] = useState('Last 30 Days');

  const onlinePartners = partners.filter((p) => p.onlineStatus === 'Online').length;
  const activeDeliveries = orders.filter((o) =>
    ['Out for Delivery', 'Order Picked Up', 'Partner Accepted', 'Delayed'].includes(
      o.status
    )
  ).length;
  const pendingPayoutAmount = payouts
    .filter((p) => p.status === 'Requested' || p.status === 'Approved')
    .reduce((sum, p) => sum + p.amount, 0);

  const recentOrderColumns = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#15192C]">#{row.id}</span>
      ),
    },
    { key: 'customerName', label: 'Customer', sortable: true },
    { key: 'sellerName', label: 'Seller', sortable: true },
    { key: 'partnerName', label: 'Partner' },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} showDot />,
    },
    {
      key: 'orderDate',
      label: 'Date',
      render: (row) => (
        <span className="text-xs text-[#64748B]">{formatDate(row.orderDate)}</span>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Dashboard"
      breadcrumbs={[{ label: 'Overview of your delivery operations' }]}
    >
      <div className="space-y-5">
        {/* Existing 6 KPI Stat Cards in Crisp Reference Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Total Revenue"
            value="₹18.7L"
            growth="14.2%"
            trend="up"
            comparison="vs last month"
            icon={IndianRupee}
            highlighted
            onClick={() => navigate('/earnings')}
          />
          <StatCard
            title="Total Orders"
            value={formatNumber(12480)}
            growth="12.5%"
            trend="up"
            comparison="vs last month"
            icon={Package}
            accentColor="blue"
            onClick={() => navigate('/orders')}
          />
          <StatCard
            title="Active Deliveries"
            value={formatNumber(activeDeliveries > 0 ? 842 : 0)}
            growth="8.1%"
            trend="up"
            comparison="in transit"
            icon={Bike}
            accentColor="orange"
            onClick={() => navigate('/live-tracking')}
          />
          <StatCard
            title="Delivery Partners"
            value={formatNumber(2580)}
            growth="10.3%"
            trend="up"
            comparison="registered"
            icon={Users}
            accentColor="blue"
            onClick={() => navigate('/partners')}
          />
          <StatCard
            title="Online Partners"
            value={formatNumber(onlinePartners > 0 ? 1920 : 0)}
            growth="7.6%"
            trend="up"
            comparison="ready now"
            icon={Radio}
            accentColor="success"
            onClick={() => navigate('/partners')}
          />
          <StatCard
            title="Pending Payouts"
            value={formatCurrency(pendingPayoutAmount)}
            growth="6.8%"
            trend="down"
            comparison="awaiting approval"
            icon={Wallet}
            accentColor="warning"
            onClick={() => navigate('/payouts')}
          />
        </div>

        {/* Middle Row: Revenue Analytics + Order Status Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ChartCard
            title="Revenue Analytics"
            className="lg:col-span-8"
            action={
              <div className="relative">
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="appearance-none bg-[#F16E1C] text-white text-xs font-semibold pl-3 pr-7 py-1.5 rounded-xl cursor-pointer focus:outline-none"
                >
                  <option value="Last 7 Days">Last 7 Days</option>
                  <option value="Last 30 Days">Last 30 Days</option>
                  <option value="Last 90 Days">Last 90 Days</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-white absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            }
          >
            <div className="flex items-center gap-5 text-xs text-[#64748B] mb-2">
              <span className="inline-flex items-center gap-2 font-medium text-[#15192C]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38479F]" />
                Revenue
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-[#15192C]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F16E1C]" />
                Commission
              </span>
            </div>
            <ResponsiveContainer width="100%" height={235}>
              <BarChart
                data={DASHBOARD_CHARTS.revenueAnalytics}
                barGap={10}
                barCategoryGap="24%"
                margin={{ top: 10, right: 8, left: -8, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#F1F4FA"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#64748B', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(241, 244, 250, 0.45)', radius: 8 }}
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #EAECEF',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                  }}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#38479F"
                  radius={[8, 8, 8, 8]}
                  barSize={22}
                  background={{ fill: '#F1F4FA', radius: 8 }}
                />
                <Bar
                  dataKey="commission"
                  name="Commission"
                  fill="#F16E1C"
                  radius={[8, 8, 8, 8]}
                  barSize={22}
                  background={{ fill: '#FFF4ED', radius: 8 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Order Status Distribution Donut */}
          <ChartCard
            title="Order Status Distribution"
            className="lg:col-span-4"
            action={
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="text-xs font-semibold text-[#64748B] hover:text-[#38479F] cursor-pointer"
              >
                See All
              </button>
            }
          >
            <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-3">
              <div className="relative w-full h-[175px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={DASHBOARD_CHARTS.orderStatusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={74}
                      paddingAngle={3}
                    >
                      {DASHBOARD_CHARTS.orderStatusDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-medium text-[#64748B]">
                    Total Orders
                  </span>
                  <span className="text-lg font-extrabold text-[#15192C] font-display tabular-nums">
                    12,480
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2">
                {DASHBOARD_CHARTS.orderStatusDistribution.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-[#525866] font-medium truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-bold text-[#15192C] tabular-nums">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>
        </div>
      </div>
    </AdminLayout>
  );
}
