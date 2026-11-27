import React, { useState } from 'react';
import {
  Download,
  FileText,
  Activity,
  CheckCircle2,
  IndianRupee,
  XCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ChartCard from '../../components/ChartCard';
import DateRangeFilter from '../../components/DateRangeFilter';
import StatCard from '../../components/StatCard';
import { DASHBOARD_CHARTS } from '../../data/mockData';
import { formatCurrency, formatNumber, exportToCSV } from '../../utils/formatters';

const REPORT_TYPES = [
  'Daily Orders Report',
  'Monthly Orders Report',
  'Delivery Partner Performance',
  'Revenue Report',
  'Earnings Report',
  'Payout Report',
  'Cancellation Report',
  'Customer Growth Report',
  'Seller Performance Report',
];

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState(REPORT_TYPES[0]);
  const [dateRange, setDateRange] = useState('30d');

  const chartData =
    selectedReport === 'Daily Orders Report'
      ? DASHBOARD_CHARTS.ordersOverview.daily.map((d) => ({
          label: d.label,
          primary: d.orders,
          secondary: d.delivered,
        }))
      : selectedReport === 'Revenue Report' || selectedReport === 'Earnings Report'
      ? DASHBOARD_CHARTS.revenueAnalytics.map((r) => ({
          label: r.label,
          primary: r.revenue,
          secondary: r.commission,
        }))
      : selectedReport === 'Delivery Partner Performance'
      ? DASHBOARD_CHARTS.partnerPerformance.map((p) => ({
          label: p.name,
          primary: p.deliveries,
          secondary: Math.round(p.rating * 20),
        }))
      : DASHBOARD_CHARTS.ordersOverview.monthly.map((m) => ({
          label: m.label,
          primary: m.orders,
          secondary: m.delivered,
        }));

  const isCurrencyReport =
    selectedReport === 'Revenue Report' || selectedReport === 'Earnings Report';

  const peakItem = chartData.reduce(
    (max, item) => (item.primary > max.primary ? item : max),
    chartData[0] || { label: '—', primary: 0 }
  );
  const avgValue = Math.round(
    chartData.reduce((sum, d) => sum + d.primary, 0) /
      Math.max(1, chartData.length)
  );
  const totalPrimary = chartData.reduce((sum, d) => sum + d.primary, 0);
  const totalSecondary = chartData.reduce((sum, d) => sum + d.secondary, 0);
  const completionPct =
    totalPrimary > 0 ? ((totalSecondary / totalPrimary) * 100).toFixed(1) : '0.0';

  const handleExportCSV = () => {
    exportToCSV(
      `${selectedReport.toLowerCase().replace(/\s+/g, '-')}.csv`,
      chartData
    );
    toast.success(`${selectedReport} exported as CSV`);
  };

  const handleDownloadPDF = () => {
    window.print();
    toast.success('Print / Save as PDF dialog opened');
  };

  return (
    <AdminLayout
      title="Reports & Analytics"
      breadcrumbs={[{ label: 'Management' }, { label: 'Reports & Analytics' }]}
    >
      <div className="space-y-5">
        {/* Clean Top Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#15192C] bg-white border border-[#EAECEF] rounded-xl focus:outline-none focus:border-[#38479F] cursor-pointer"
            >
              {REPORT_TYPES.map((rep) => (
                <option key={rep} value={rep}>
                  {rep}
                </option>
              ))}
            </select>
            <DateRangeFilter value={dateRange} onChange={setDateRange} />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#EAECEF] bg-white hover:bg-[#F8F9FB] text-[#15192C] rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-xl hover:bg-[#2E3B87] transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Report Period Orders"
            value="16,420"
            growth="14.2%"
            trend="up"
            comparison="vs last period"
            icon={Activity}
            highlighted
          />
          <StatCard
            title="Fulfillment Rate"
            value="96.5%"
            growth="1.2%"
            trend="up"
            comparison="vs last period"
            icon={CheckCircle2}
            accentColor="success"
          />
          <StatCard
            title="Gross Volume"
            value={formatCurrency(1982000)}
            growth="18.4%"
            trend="up"
            comparison="vs last period"
            icon={IndianRupee}
            accentColor="orange"
          />
          <StatCard
            title="Cancellation Rate"
            value="2.1%"
            growth="0.4%"
            trend="down"
            comparison="vs last period"
            icon={XCircle}
            accentColor="danger"
          />
        </div>

        {/* Clean Report Analytics Card */}
        <ChartCard
          title={selectedReport}
          subtitle={`Trend & fulfillment efficiency for selected period (${dateRange})`}
          action={
            <div className="flex items-center gap-5 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-2 font-medium text-[#15192C]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38479F]" />
                {selectedReport === 'Daily Orders Report'
                  ? 'Total Orders'
                  : 'Primary Metric'}
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-[#15192C]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F16E1C]" />
                {selectedReport === 'Daily Orders Report'
                  ? 'Delivered'
                  : 'Secondary Metric'}
              </span>
            </div>
          }
        >
          <div className="space-y-5">
            {/* Highlight Summary Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B]">
                  Peak ({peakItem.label})
                </span>
                <span className="text-sm font-bold text-[#15192C] tabular-nums">
                  {isCurrencyReport
                    ? formatCurrency(peakItem.primary)
                    : formatNumber(peakItem.primary)}
                </span>
              </div>
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B]">
                  Period Average
                </span>
                <span className="text-sm font-bold text-[#38479F] tabular-nums">
                  {isCurrencyReport
                    ? formatCurrency(avgValue)
                    : formatNumber(avgValue)}
                </span>
              </div>
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B]">
                  {isCurrencyReport ? 'Margin Ratio' : 'Completion Rate'}
                </span>
                <span className="text-sm font-bold text-[#16A36A] tabular-nums">
                  {completionPct}%
                </span>
              </div>
            </div>

            {/* Rounded Grouped Pill-Bar Chart with Soft Background Tracks */}
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={chartData}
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
                  tickFormatter={(v) =>
                    isCurrencyReport
                      ? `₹${(v / 100000).toFixed(1)}L`
                      : formatNumber(v)
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(241, 244, 250, 0.45)', radius: 8 }}
                  formatter={(val) =>
                    isCurrencyReport ? formatCurrency(val) : formatNumber(val)
                  }
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #EAECEF',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                  }}
                />
                <Bar
                  dataKey="primary"
                  name={
                    selectedReport === 'Daily Orders Report'
                      ? 'Total Orders'
                      : 'Primary Metric'
                  }
                  fill="#38479F"
                  radius={[8, 8, 8, 8]}
                  barSize={24}
                  background={{ fill: '#F1F4FA', radius: 8 }}
                />
                <Bar
                  dataKey="secondary"
                  name={
                    selectedReport === 'Daily Orders Report'
                      ? 'Delivered'
                      : 'Secondary Metric'
                  }
                  fill="#F16E1C"
                  radius={[8, 8, 8, 8]}
                  barSize={24}
                  background={{ fill: '#FFF4ED', radius: 8 }}
                />
              </BarChart>
            </ResponsiveContainer>

            {/* Period Breakdown Chips */}
            <div className="pt-3 border-t border-[#F1F3F7] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {chartData.map((item) => (
                <div
                  key={item.label}
                  className="px-3 py-2 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center"
                >
                  <p className="text-[11px] font-semibold text-[#64748B]">
                    {item.label}
                  </p>
                  <p className="text-xs font-bold text-[#15192C] tabular-nums mt-0.5">
                    {isCurrencyReport
                      ? `₹${(item.primary / 100000).toFixed(1)}L`
                      : formatNumber(item.primary)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>
    </AdminLayout>
  );
}
