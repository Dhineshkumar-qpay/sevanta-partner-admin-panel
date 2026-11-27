import React, { useState, useMemo } from 'react';
import {
  Banknote,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/StatCard';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, maskAccountNumber } from '../../utils/formatters';

export default function PayoutsPage() {
  const { payouts, updatePayout } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payouts.filter((p) => {
      const matchesSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.partnerName.toLowerCase().includes(q) ||
        p.partnerId.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [payouts, search, statusFilter]);

  const stats = useMemo(() => {
    const sumBy = (status) =>
      payouts
        .filter((p) => (status ? p.status === status : true))
        .reduce((acc, p) => acc + p.amount, 0);
    return {
      total: sumBy(null),
      pending: sumBy('Requested'),
      approved: sumBy('Approved'),
      paid: sumBy('Paid'),
      failed: sumBy('Failed'),
    };
  }, [payouts]);

  const columns = [
    {
      key: 'id',
      label: 'Payout ID',
      sortable: true,
      render: (r) => <span className="font-semibold text-[#15192C]">{r.id}</span>,
    },
    { key: 'partnerName', label: 'Partner Name', sortable: true },
    { key: 'partnerId', label: 'Partner ID' },
    {
      key: 'bankAccount',
      label: 'Bank Account',
      render: (r) => (
        <span className="font-mono text-xs text-[#777D91]">
          {maskAccountNumber(r.bankAccount)}
        </span>
      ),
    },
    {
      key: 'amount',
      label: 'Requested Amount',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-semibold">{formatCurrency(r.amount)}</span>
      ),
    },
    {
      key: 'requestDate',
      label: 'Request Date',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-[#777D91]">{formatDate(r.requestDate)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Payout Status',
      render: (r) => <StatusBadge status={r.status} showDot />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPayout(r);
            }}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#38479F] hover:bg-[#38479F]/8"
            title="View Request"
          >
            <Eye className="w-4 h-4" />
          </button>
          {r.status === 'Requested' && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmAction({
                    title: 'Approve Payout Request',
                    message: `Approve ${formatCurrency(r.amount)} payout for ${r.partnerName}?`,
                    variant: 'success',
                    confirmText: 'Approve Payout',
                    onConfirm: () =>
                      updatePayout(
                        r.id,
                        {
                          status: 'Approved',
                          txnRef: `UTR${Math.floor(1000000000 + Math.random() * 9000000000)}`,
                        },
                        `Payout ${r.id} approved`
                      ),
                  });
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#16A36A] text-white hover:bg-[#128A59]"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmAction({
                    title: 'Reject Payout Request',
                    message: `Reject payout ${r.id} for ${r.partnerName}?`,
                    variant: 'danger',
                    confirmText: 'Reject',
                    onConfirm: () =>
                      updatePayout(
                        r.id,
                        { status: 'Failed' },
                        `Payout ${r.id} rejected`
                      ),
                  });
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#DC4C4C]/30 text-[#DC4C4C] hover:bg-[#DC4C4C]/5"
              >
                Reject
              </button>
            </>
          )}
          {(r.status === 'Approved' || r.status === 'Processing') && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmAction({
                  title: 'Mark Payout as Paid',
                  message: `Confirm bank settlement of ${formatCurrency(r.amount)} to ${r.partnerName}?`,
                  variant: 'primary',
                  confirmText: 'Mark as Paid',
                  onConfirm: () =>
                    updatePayout(
                      r.id,
                      {
                        status: 'Paid',
                        txnRef:
                          r.txnRef ||
                          `UTR${Math.floor(1000000000 + Math.random() * 9000000000)}`,
                      },
                      `Payout ${r.id} marked as Paid`
                    ),
                });
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#38479F] text-white hover:bg-[#2E3B87]"
            >
              Mark Paid
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Payout Management"
      breadcrumbs={[{ label: 'Finance' }, { label: 'Payout Management' }]}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            title="Total Payouts"
            value={formatCurrency(stats.total)}
            icon={Banknote}
            accentColor="blue"
          />
          <StatCard
            title="Pending Requests"
            value={formatCurrency(stats.pending)}
            icon={Clock}
            accentColor="warning"
          />
          <StatCard
            title="Approved Payouts"
            value={formatCurrency(stats.approved)}
            icon={CheckCircle2}
            accentColor="blue"
          />
          <StatCard
            title="Paid Amount"
            value={formatCurrency(stats.paid)}
            icon={CheckCircle2}
            accentColor="success"
          />
          <StatCard
            title="Failed Payouts"
            value={formatCurrency(stats.failed)}
            icon={AlertTriangle}
            accentColor="danger"
          />
        </div>

        <div className="bg-white border border-[#E5E8F0] rounded-2xl p-4 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_28px_-8px_rgba(15,23,42,0.05)] flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search Payout ID, partner name or ID..."
            className="w-full sm:w-72"
          />
          <FilterDropdown
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={['All', 'Requested', 'Approved', 'Processing', 'Paid', 'Failed']}
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          pageSize={8}
          onRowClick={(r) => setSelectedPayout(r)}
        />
      </div>

      {/* Payout Detail Modal */}
      <Modal
        isOpen={Boolean(selectedPayout)}
        onClose={() => setSelectedPayout(null)}
        title={selectedPayout ? `Payout Request ${selectedPayout.id}` : ''}
        size="sm"
      >
        {selectedPayout && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F8FC] border border-[#E8EAF1]">
              <span className="text-[#777D91]">Status</span>
              <StatusBadge status={selectedPayout.status} showDot />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#777D91]">Partner</p>
                <p className="font-semibold mt-0.5">
                  {selectedPayout.partnerName} ({selectedPayout.partnerId})
                </p>
              </div>
              <div>
                <p className="text-[#777D91]">Amount</p>
                <p className="font-bold text-[#16A36A] mt-0.5">
                  {formatCurrency(selectedPayout.amount)}
                </p>
              </div>
              <div>
                <p className="text-[#777D91]">Bank Account</p>
                <p className="font-mono font-semibold mt-0.5">
                  {maskAccountNumber(selectedPayout.bankAccount)}
                </p>
              </div>
              <div>
                <p className="text-[#777D91]">IFSC Code</p>
                <p className="font-mono font-semibold mt-0.5">
                  {selectedPayout.ifsc}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#777D91]">Transaction Reference</p>
                <p className="font-mono font-semibold mt-0.5 text-[#38479F]">
                  {selectedPayout.txnRef || 'Not generated yet'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.title}
        message={confirmAction?.message}
        variant={confirmAction?.variant}
        confirmText={confirmAction?.confirmText}
        onConfirm={() => confirmAction?.onConfirm()}
      />
    </AdminLayout>
  );
}
