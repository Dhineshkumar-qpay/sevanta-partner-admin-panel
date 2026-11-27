import React, { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DateRangeFilter from '../../components/DateRangeFilter';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, exportToCSV } from '../../utils/formatters';

export default function TransactionsPage() {
  const { transactions } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('30d');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.referenceId.toLowerCase().includes(q) ||
        t.party.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [transactions, search, typeFilter, statusFilter]);

  const columns = [
    {
      key: 'id',
      label: 'Transaction ID',
      sortable: true,
      render: (r) => <span className="font-semibold text-[#15192C]">{r.id}</span>,
    },
    { key: 'referenceId', label: 'Reference ID', sortable: true },
    { key: 'party', label: 'Partner / Customer', sortable: true },
    { key: 'type', label: 'Transaction Type' },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-semibold">{formatCurrency(r.amount)}</span>
      ),
    },
    { key: 'method', label: 'Payment Method' },
    {
      key: 'date',
      label: 'Transaction Date',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-[#777D91]">{formatDate(r.date, true)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} showDot />,
    },
  ];

  return (
    <AdminLayout
      title="Transactions"
      breadcrumbs={[{ label: 'Finance' }, { label: 'Transactions' }]}
    >
      <div className="space-y-4">
        <div className="bg-white border border-[#E5E8F0] rounded-2xl p-4 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_28px_-8px_rgba(15,23,42,0.05)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search Transaction ID, Reference, or Party..."
              className="w-full sm:w-64"
            />
            <FilterDropdown
              label="Type"
              value={typeFilter}
              onChange={setTypeFilter}
              options={[
                'All',
                'Delivery Earnings',
                'Partner Payouts',
                'Commission',
                'Refunds',
                'Adjustments',
              ]}
            />
            <FilterDropdown
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={['All', 'Completed', 'Paid', 'Pending', 'Failed']}
            />
            <DateRangeFilter value={dateFilter} onChange={setDateFilter} />
          </div>

          <button
            type="button"
            onClick={() => {
              exportToCSV('sevanta-transactions.csv', filtered);
              toast.success('Transactions exported to CSV');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E8EAF1] bg-white hover:bg-[#F7F8FC] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <DataTable columns={columns} data={filtered} pageSize={10} />
      </div>
    </AdminLayout>
  );
}
