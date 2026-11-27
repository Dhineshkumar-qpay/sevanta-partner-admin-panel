import React, { useState } from 'react';
import {
  IndianRupee,
  TrendingUp,
  Calendar,
  Clock,
  Percent,
  Wallet,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/StatCard';
import ChartCard from '../../components/ChartCard';
import DataTable from '../../components/DataTable';
import DateRangeFilter from '../../components/DateRangeFilter';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { DASHBOARD_CHARTS } from '../../data/mockData';
import { formatCurrency, exportToCSV } from '../../utils/formatters';

export default function EarningsPage() {
  const { partners, orders } = useApp();
  const [dateRange, setDateRange] = useState('30d');
  const [viewMode, setViewMode] = useState('partner');

  const partnerColumns = [
    {
      key: 'id',
      label: 'Partner ID',
      sortable: true,
      render: (r) => <span className="font-semibold text-[#15192C]">{r.id}</span>,
    },
    { key: 'name', label: 'Partner Name', sortable: true },
    { key: 'zone', label: 'Zone' },
    {
      key: 'totalDeliveries',
      label: 'Deliveries',
      sortable: true,
      align: 'right',
    },
    {
      key: 'earningsMonth',
      label: 'This Month',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-semibold text-[#15192C] tabular-nums">
          {formatCurrency(r.earningsMonth)}
        </span>
      ),
    },
    {
      key: 'earningsTotal',
      label: 'Lifetime Earnings',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-semibold text-[#15192C] tabular-nums">
          {formatCurrency(r.earningsTotal)}
        </span>
      ),
    },
  ];

  const orderColumns = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (r) => <span className="font-semibold text-[#15192C]">#{r.id}</span>,
    },
    { key: 'partnerName', label: 'Delivery Partner' },
    {
      key: 'amount',
      label: 'Order Value',
      align: 'right',
      render: (r) => (
        <span className="tabular-nums">{formatCurrency(r.amount)}</span>
      ),
    },
    {
      key: 'deliveryFee',
      label: 'Delivery Earning',
      align: 'right',
      render: (r) => (
        <span className="font-semibold text-[#15192C] tabular-nums">
          {formatCurrency(r.deliveryFee)}
        </span>
      ),
    },
    {
      key: 'commission',
      label: 'Platform Commission (15%)',
      align: 'right',
      render: (r) => (
        <span className="font-semibold text-[#15192C] tabular-nums">
          {formatCurrency(Math.round(r.amount * 0.15))}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} showDot />,
    },
  ];

  const earningsPieData = [
    { name: 'Partner Delivery Earnings', value: 1484700, pct: 74.9, color: '#38479F' },
    { name: 'Platform Commission', value: 297300, pct: 15.0, color: '#16A36A' },
    { name: 'Surge & Incentives', value: 157200, pct: 7.9, color: '#F16E1C' },
    { name: 'Pending Settlements', value: 42800, pct: 2.2, color: '#E7A23B' },
  ];

  const handleExport = () => {
    const rows = viewMode === 'partner' ? partners : orders;
    exportToCSV(`sevanta-${viewMode}-earnings.csv`, rows);
    toast.success('Earnings report exported to CSV');
  };

  return (
    <AdminLayout
      title="Earnings Management"
      breadcrumbs={[{ label: 'Finance' }, { label: 'Earnings' }]}
    >
      <div className="space-y-5">
        {/* Clean Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-[#64748B]">
            Platform delivery fees, partner settlements, and commission ledger
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <DateRangeFilter value={dateRange} onChange={setDateRange} />
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#38479F] hover:bg-[#2E3B87] text-white rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* 6 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Total Delivery Earnings"
            value={formatCurrency(678650)}
            growth="15.3%"
            trend="up"
            comparison="vs last month"
            icon={Wallet}
            highlighted
          />
          <StatCard
            title="Today's Earnings"
            value={formatCurrency(28450)}
            growth="8.1%"
            trend="up"
            comparison="vs yesterday"
            icon={IndianRupee}
            accentColor="success"
          />
          <StatCard
            title="Weekly Earnings"
            value={formatCurrency(184200)}
            growth="11.4%"
            trend="up"
            comparison="vs last week"
            icon={TrendingUp}
            accentColor="blue"
          />
          <StatCard
            title="Monthly Earnings"
            value={formatCurrency(678650)}
            growth="14.9%"
            trend="up"
            comparison="vs last month"
            icon={Calendar}
            accentColor="orange"
          />
          <StatCard
            title="Pending Earnings"
            value={formatCurrency(42800)}
            growth="2.4%"
            trend="down"
            comparison="settlement due"
            icon={Clock}
            accentColor="warning"
          />
          <StatCard
            title="Total Commission"
            value={formatCurrency(297300)}
            growth="18.2%"
            trend="up"
            comparison="15% margin"
            icon={Percent}
            accentColor="success"
          />
        </div>

        {/* 2-Column Analytics Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Pie / Donut Breakdown */}
          <ChartCard
            title="Earnings & Commission Breakdown"
            subtitle="Distribution of gross delivery volume (₹)"
            className="lg:col-span-7"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center h-full">
              <div className="sm:col-span-5 relative h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={earningsPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {earningsPieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => formatCurrency(v)}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #EAECEF',
                        fontSize: '12px',
                        boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-medium text-[#64748B]">
                    Total Volume
                  </span>
                  <span className="text-lg font-extrabold text-[#15192C] font-display tabular-nums mt-0.5">
                    ₹19.82L
                  </span>
                </div>
              </div>

              <div className="sm:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {earningsPieData.map((item) => (
                  <div
                    key={item.name}
                    className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#525866] truncate">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="text-[11px] font-bold text-[#15192C] tabular-nums">
                        {item.pct}%
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#15192C] font-display tabular-nums">
                      {formatCurrency(item.value)}
                    </p>
                    <div className="w-full h-1.5 rounded-full bg-[#EAECEF] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.pct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Monthly Revenue & Commission Ledger */}
          <ChartCard
            title="Monthly Settlement Summary"
            subtitle="6-month revenue & commission split"
            className="lg:col-span-5"
          >
            <div className="space-y-3">
              {DASHBOARD_CHARTS.revenueAnalytics.map((m) => (
                <div
                  key={m.label}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 font-bold text-[#38479F]">{m.label}</span>
                    <span className="font-semibold text-[#15192C] tabular-nums">
                      {formatCurrency(m.revenue)}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold tabular-nums">
                    +{formatCurrency(m.commission)}
                  </span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        {/* Detailed Earning Records */}
        <div className="space-y-3">
          <div className="bg-white border border-[#EAECEF] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#15192C] font-display">
                Detailed Earning Records
              </h2>
              <p className="text-xs text-[#64748B]">
                Partner settlement totals and per-order fee breakdowns
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#EAECEF] p-1 bg-[#F8F9FB]">
              <button
                type="button"
                onClick={() => setViewMode('partner')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'partner'
                    ? 'bg-[#38479F] text-white'
                    : 'text-[#64748B] hover:text-[#15192C]'
                }`}
              >
                Partner-wise Earnings
              </button>
              <button
                type="button"
                onClick={() => setViewMode('order')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'order'
                    ? 'bg-[#38479F] text-white'
                    : 'text-[#64748B] hover:text-[#15192C]'
                }`}
              >
                Order-wise Earnings
              </button>
            </div>
          </div>

          {viewMode === 'partner' ? (
            <DataTable columns={partnerColumns} data={partners} pageSize={8} />
          ) : (
            <DataTable columns={orderColumns} data={orders} pageSize={8} />
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
