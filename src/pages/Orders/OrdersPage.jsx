import React, { useState, useMemo } from 'react';
import {
  Download,
  Eye,
  FileText,
  UserCheck,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Package,
  Sparkles,
  Bike,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/StatCard';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DateRangeFilter from '../../components/DateRangeFilter';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import DetailDrawer from '../../components/DetailDrawer';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  exportToCSV,
} from '../../utils/formatters';

const ORDER_WORKFLOW = [
  'Order Placed',
  'Partner Assigned',
  'Partner Accepted',
  'Reached Pickup',
  'Order Picked Up',
  'Out for Delivery',
  'Delivered',
];

const ALL_STATUSES = [
  'All',
  ...ORDER_WORKFLOW,
  'Delayed',
  'Partner Rejected',
  'Cancelled',
  'Failed Delivery',
  'Return Initiated',
];

const ORDER_TABS = [
  'All Orders',
  'New Orders',
  'Active Orders',
  'In Progress',
  'Completed',
  'Cancelled',
];

const matchesOrderTab = (order, tab) => {
  if (tab === 'All Orders') return true;
  if (tab === 'New Orders') return order.status === 'Order Placed';
  if (tab === 'Active Orders')
    return [
      'Partner Assigned',
      'Partner Accepted',
      'Reached Pickup',
      'Order Picked Up',
      'Out for Delivery',
      'Delayed',
    ].includes(order.status);
  if (tab === 'In Progress')
    return [
      'Partner Accepted',
      'Reached Pickup',
      'Order Picked Up',
      'Out for Delivery',
      'Delayed',
    ].includes(order.status);
  if (tab === 'Completed') return order.status === 'Delivered';
  if (tab === 'Cancelled')
    return [
      'Cancelled',
      'Failed Delivery',
      'Partner Rejected',
      'Return Initiated',
    ].includes(order.status);
  return true;
};

export default function OrdersPage() {
  const { orders, updateOrder, partners, globalSearch } = useApp();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All Orders');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('30d');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [reassignPartnerId, setReassignPartnerId] = useState('');
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const countForTab = (tab) =>
    orders.filter((o) => matchesOrderTab(o, tab)).length;

  const filteredOrders = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return orders.filter((o) => {
      const matchesTab = matchesOrderTab(o, activeTab);
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.sellerName.toLowerCase().includes(q) ||
        o.partnerName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      return matchesTab && matchesSearch && matchesStatus;
    });
  }, [orders, search, globalSearch, activeTab, statusFilter]);

  const handleDownloadInvoice = (order) => {
    const invoiceText = [
      `SEVANTA LOGISTICS - TAX INVOICE`,
      `Order ID: ${order.id}`,
      `Date: ${formatDate(order.orderDate, true)}`,
      `Customer: ${order.customerName} (${order.customerPhone})`,
      `Seller: ${order.sellerName}`,
      `Delivery Address: ${order.deliveryAddress}`,
      `----------------------------------------`,
      ...(order.items || []).map(
        (i) => `${i.name} x${i.qty} — ${formatCurrency(i.price)}`
      ),
      `Delivery Fee: ${formatCurrency(order.deliveryFee)}`,
      `Total Amount: ${formatCurrency(order.amount)}`,
      `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    ].join('\n');

    const blob = new Blob([invoiceText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Invoice downloaded for ${order.id}`);
  };

  const handleReassignPartner = () => {
    if (!selectedOrder || !reassignPartnerId) return;
    const partner = partners.find((p) => p.id === reassignPartnerId);
    if (!partner) return;
    updateOrder(
      selectedOrder.id,
      {
        partnerId: partner.id,
        partnerName: partner.name,
        status:
          selectedOrder.status === 'Order Placed'
            ? 'Partner Assigned'
            : selectedOrder.status,
      },
      `Order ${selectedOrder.id} assigned to ${partner.name}`
    );
    setReassignPartnerId('');
  };

  const columns = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#15192C]">{row.id}</span>
      ),
    },
    { key: 'customerName', label: 'Customer', sortable: true },
    { key: 'sellerName', label: 'Seller', sortable: true },
    { key: 'partnerName', label: 'Delivery Partner' },
    {
      key: 'orderDate',
      label: 'Order Date',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-[#777D91]">{formatDate(row.orderDate)}</span>
      ),
    },
    {
      key: 'pickupAddress',
      label: 'Pickup Address',
      render: (row) => (
        <span className="block max-w-[140px] truncate text-xs text-[#777D91]">
          {row.pickupAddress}
        </span>
      ),
    },
    {
      key: 'deliveryAddress',
      label: 'Delivery Address',
      render: (row) => (
        <span className="block max-w-[140px] truncate text-xs text-[#777D91]">
          {row.deliveryAddress}
        </span>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      render: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: 'status',
      label: 'Delivery Status',
      render: (row) => <StatusBadge status={row.status} showDot />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrderId(row.id);
            }}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#38479F] hover:bg-[#38479F]/8 transition-colors"
            title="View Order Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleDownloadInvoice(row);
            }}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#20243A] hover:bg-[#F7F8FC] transition-colors"
            title="Download Invoice"
          >
            <FileText className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const currentStepIndex = selectedOrder
    ? ORDER_WORKFLOW.indexOf(selectedOrder.status)
    : -1;

  return (
    <AdminLayout
      title="Order Management"
      breadcrumbs={[{ label: 'Orders' }]}
    >
      <div className="space-y-4">
        {/* Order Counts Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-3.5">
          <StatCard
            title="All Orders"
            value={formatNumber(countForTab('All Orders'))}
            comparison="total volume"
            icon={Package}
            highlighted
            onClick={() => setActiveTab('All Orders')}
          />
          <StatCard
            title="New Orders"
            value={formatNumber(countForTab('New Orders'))}
            comparison="awaiting pickup"
            icon={Sparkles}
            accentColor="blue"
            onClick={() => setActiveTab('New Orders')}
          />
          <StatCard
            title="Active Orders"
            value={formatNumber(countForTab('Active Orders'))}
            comparison="assigned & live"
            icon={Bike}
            accentColor="orange"
            onClick={() => setActiveTab('Active Orders')}
          />
          <StatCard
            title="In Progress"
            value={formatNumber(countForTab('In Progress'))}
            comparison="on the way"
            icon={Clock}
            accentColor="warning"
            onClick={() => setActiveTab('In Progress')}
          />
          <StatCard
            title="Completed"
            value={formatNumber(countForTab('Completed'))}
            comparison="delivered"
            icon={CheckCircle2}
            accentColor="success"
            onClick={() => setActiveTab('Completed')}
          />
          <StatCard
            title="Cancelled"
            value={formatNumber(countForTab('Cancelled'))}
            comparison="cancelled / failed"
            icon={XCircle}
            accentColor="danger"
            onClick={() => setActiveTab('Cancelled')}
          />
        </div>

        {/* Segmented Order Category Tabs (Live Tracking Style) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="bg-white border border-[#EAECEF] rounded-2xl p-1.5 flex flex-wrap items-center gap-1">
            {ORDER_TABS.map((tab) => {
              const active = activeTab === tab;
              const count = countForTab(tab);
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${active
                    ? 'bg-[#38479F] text-white shadow-[0_4px_12px_rgba(56,71,159,0.24)]'
                    : 'text-[#64748B] hover:text-[#15192C] hover:bg-[#F8F9FB]'
                    }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${active
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F1F3F9] text-[#64748B]'
                      }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white border border-[#E5E8F0] rounded-2xl p-4 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_28px_-8px_rgba(15,23,42,0.05)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by Order ID, customer, seller, partner..."
              className="w-full sm:w-72"
            />
            <FilterDropdown
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={ALL_STATUSES}
            />
            <DateRangeFilter value={dateFilter} onChange={setDateFilter} />
          </div>

          <button
            type="button"
            onClick={() => {
              exportToCSV('sevanta-orders.csv', filteredOrders, [
                { key: 'id', label: 'Order ID' },
                { key: 'customerName', label: 'Customer' },
                { key: 'sellerName', label: 'Seller' },
                { key: 'partnerName', label: 'Partner' },
                { key: 'amount', label: 'Amount (INR)' },
                { key: 'paymentStatus', label: 'Payment Status' },
                { key: 'status', label: 'Delivery Status' },
                { key: 'orderDate', label: 'Order Date' },
              ]);
              toast.success('Orders exported to CSV');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E8EAF1] bg-white text-[#20243A] hover:bg-[#F7F8FC] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        {/* Orders Table */}
        <DataTable
          columns={columns}
          data={filteredOrders}
          pageSize={8}
          onRowClick={(row) => setSelectedOrderId(row.id)}
          emptyTitle="No matching orders"
          emptyDescription="Try clearing your search or status filter."
        />
      </div>

      {/* Order Detail Drawer */}
      <DetailDrawer
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? `Order ${selectedOrder.id}` : ''}
        subtitle={
          selectedOrder
            ? `Placed on ${formatDate(selectedOrder.orderDate, true)}`
            : ''
        }
        footer={
          selectedOrder && (
            <>
              <button
                type="button"
                onClick={() => handleDownloadInvoice(selectedOrder)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#E8EAF1] bg-white rounded-lg text-[#20243A] hover:bg-[#F7F8FC]"
              >
                <FileText className="w-3.5 h-3.5" />
                Download Invoice
              </button>
              {!['Delivered', 'Cancelled'].includes(selectedOrder.status) && (
                <button
                  type="button"
                  onClick={() => setCancelConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#DC4C4C] text-white rounded-lg hover:bg-[#C13B3B]"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Cancel Order
                </button>
              )}
            </>
          )
        }
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Status & Amount Summary */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#F7F8FC] border border-[#E8EAF1]">
              <div>
                <p className="text-xs text-[#777D91]">Current Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedOrder.status} showDot />
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#777D91]">Order Total</p>
                <p className="text-lg font-bold text-[#20243A] font-display">
                  {formatCurrency(selectedOrder.amount)}
                </p>
              </div>
            </div>

            {/* Cancellation Reason if applicable */}
            {selectedOrder.cancellationReason && (
              <div className="p-3.5 rounded-lg bg-[#DC4C4C]/8 border border-[#DC4C4C]/20 text-xs text-[#DC4C4C]">
                <strong>Cancellation / Failure Note:</strong>{' '}
                {selectedOrder.cancellationReason}
              </div>
            )}

            {/* Order Workflow Timeline */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#777D91] mb-3">
                Order Fulfillment Timeline
              </h4>
              <div className="space-y-2.5">
                {ORDER_WORKFLOW.map((step, idx) => {
                  const completed =
                    currentStepIndex >= idx ||
                    selectedOrder.status === 'Delivered';
                  const isCurrent = selectedOrder.status === step;
                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${completed
                          ? 'bg-[#16A36A] text-white'
                          : 'bg-[#F1F2F7] text-[#777D91]'
                          }`}
                      >
                        {completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="flex-1 flex items-center justify-between">
                        <span
                          className={`text-xs ${isCurrent
                            ? 'font-bold text-[#38479F]'
                            : completed
                              ? 'font-medium text-[#20243A]'
                              : 'text-[#777D91]'
                            }`}
                        >
                          {step}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-semibold text-[#38479F] bg-[#38479F]/10 px-2 py-0.5 rounded-full">
                            Current
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Partner Reassignment */}
            <div className="p-4 rounded-xl border border-[#E8EAF1] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#777D91]">
                  Delivery Partner Assignment
                </h4>
                <span className="text-xs font-semibold text-[#20243A]">
                  {selectedOrder.partnerName}
                </span>
              </div>
              <div className="flex gap-2">
                <select
                  value={reassignPartnerId}
                  onChange={(e) => setReassignPartnerId(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs border border-[#E8EAF1] rounded-lg bg-white focus:outline-none focus:border-[#38479F]"
                >
                  <option value="">Select partner to assign / reassign...</option>
                  {partners
                    .filter((p) => p.accountStatus === 'Active')
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.onlineStatus} • {p.vehicleType})
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={handleReassignPartner}
                  disabled={!reassignPartnerId}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg hover:bg-[#2E3B87] disabled:opacity-40 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Assign
                </button>
              </div>
            </div>

            {/* Pickup & Drop Addresses */}
            <div className="space-y-3 text-xs border border-[#E8EAF1] rounded-xl p-4">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F16E1C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#20243A]">
                    Pickup: {selectedOrder.sellerName}
                  </p>
                  <p className="text-[#777D91]">{selectedOrder.pickupAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#20243A]">
                    Delivery: {selectedOrder.customerName} ({selectedOrder.customerPhone})
                  </p>
                  <p className="text-[#777D91]">{selectedOrder.deliveryAddress}</p>
                </div>
              </div>
            </div>

            {/* Items Breakdown */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#777D91] mb-2">
                Order Items
              </h4>
              <div className="border border-[#E8EAF1] rounded-xl divide-y divide-[#F1F2F7] text-xs">
                {(selectedOrder.items || []).map((item, idx) => (
                  <div key={idx} className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-[#20243A]">
                      {item.name}{' '}
                      <span className="text-[#777D91]">× {item.qty}</span>
                    </span>
                    <span className="font-semibold">{formatCurrency(item.price)}</span>
                  </div>
                ))}
                <div className="px-4 py-2.5 flex items-center justify-between bg-[#F7F8FC]">
                  <span className="text-[#777D91]">Delivery Fee</span>
                  <span className="font-medium">
                    {formatCurrency(selectedOrder.deliveryFee)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ConfirmationDialog
        isOpen={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${selectedOrder?.id}? This action will mark the order as Cancelled.`}
        confirmText="Cancel Order"
        variant="danger"
        onConfirm={() => {
          if (selectedOrder) {
            updateOrder(
              selectedOrder.id,
              {
                status: 'Cancelled',
                cancellationReason: 'Cancelled by Operations Admin',
              },
              `Order ${selectedOrder.id} cancelled`
            );
          }
        }}
      />
    </AdminLayout>
  );
}
