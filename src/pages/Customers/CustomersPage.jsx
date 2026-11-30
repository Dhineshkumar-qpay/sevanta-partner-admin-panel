import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Ban, CheckCircle2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function CustomersPage() {
  const { customers, updateCustomer, globalSearch } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [blockTarget, setBlockTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return customers.filter((c) => {
      const matchesSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [customers, search, globalSearch, statusFilter]);

  const columns = [
    {
      key: 'id',
      label: 'Customer ID',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#15192C]">{row.id}</span>
      ),
    },
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#F16E1C]/12 text-[#F16E1C] text-xs font-bold flex items-center justify-center shrink-0">
            {row.avatar}
          </div>
          <div>
            <p className="font-semibold text-[#20243A]">{row.name}</p>
            <p className="text-[11px] text-[#777D91]">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'phone', label: 'Mobile Number' },
    {
      key: 'totalOrders',
      label: 'Total Orders',
      sortable: true,
      align: 'right',
    },
    {
      key: 'totalSpending',
      label: 'Total Spending',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.totalSpending)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Account Status',
      render: (row) => <StatusBadge status={row.status} showDot />,
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-[#777D91]">
          {formatDate(row.registrationDate)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/customers/${row.id}`);
            }}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#38479F] hover:bg-[#38479F]/8 cursor-pointer"
            title="View Customer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setBlockTarget(row);
            }}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#DC4C4C] hover:bg-[#DC4C4C]/8"
            title={row.status === 'Active' ? 'Block Customer' : 'Unblock Customer'}
          >
            {row.status === 'Active' ? (
              <Ban className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
            )}
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Customer Management"
      breadcrumbs={[{ label: 'Customers' }]}
    >
      <div className="space-y-4">
        <div className="bg-white border border-[#E5E8F0] rounded-2xl p-4 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_28px_-8px_rgba(15,23,42,0.05)] flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, mobile, email or ID..."
            className="w-full sm:w-72"
          />
          <FilterDropdown
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={['All', 'Active', 'Blocked']}
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          pageSize={8}
          onRowClick={(row) => navigate(`/customers/${row.id}`)}
        />
      </div>

      <ConfirmationDialog
        isOpen={Boolean(blockTarget)}
        onClose={() => setBlockTarget(null)}
        title={
          blockTarget?.status === 'Active'
            ? 'Block Customer Account'
            : 'Unblock Customer Account'
        }
        message={`Are you sure you want to ${
          blockTarget?.status === 'Active' ? 'block' : 'unblock'
        } ${blockTarget?.name}?`}
        variant={blockTarget?.status === 'Active' ? 'danger' : 'success'}
        confirmText={blockTarget?.status === 'Active' ? 'Block' : 'Unblock'}
        onConfirm={() => {
          if (blockTarget) {
            const next = blockTarget.status === 'Active' ? 'Blocked' : 'Active';
            updateCustomer(
              blockTarget.id,
              { status: next },
              `${blockTarget.name} marked as ${next}`
            );
          }
        }}
      />
    </AdminLayout>
  );
}
