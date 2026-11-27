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
} from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DateRangeFilter from '../../components/DateRangeFilter';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import DetailDrawer from '../../components/DetailDrawer';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, exportToCSV } from '../../utils/formatters';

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

export default function OrdersPage() {
  const { orders, updateOrder, partners, globalSearch } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('30d');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [reassignPartnerId, setReassignPartnerId] = useState('');
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const filteredOrders = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return orders.filter((o) => {
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.sellerName.toLowerCase().includes(q) ||
        o.partnerName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, globalSearch, statusFilter]);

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
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                          completed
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
                          className={`text-xs ${
                            isCurrent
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
