import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';

export default function SellersPage() {
  const { sellers, globalSearch } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return sellers.filter((s) => {
      const matchesSearch =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.businessName.toLowerCase().includes(q) ||
        s.ownerName.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q);
      const matchesVerification =
        verificationFilter === 'All' ||
        s.verificationStatus === verificationFilter;
      return matchesSearch && matchesVerification;
    });
  }, [sellers, search, globalSearch, verificationFilter]);

  const columns = [
    {
      key: 'id',
      label: 'Seller ID',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#15192C]">{row.id}</span>
      ),
    },
    {
      key: 'businessName',
      label: 'Business',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div>
            <p className="font-semibold text-[#20243A]">{row.businessName}</p>
            <p className="text-[11px] text-[#777D91]">{row.category}</p>
          </div>
        </div>
      ),
    },
    { key: 'ownerName', label: 'Owner Name', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'location', label: 'Location' },
    {
      key: 'verificationStatus',
      label: 'Verification',
      render: (row) => <StatusBadge status={row.verificationStatus} />,
    },
    {
      key: 'totalOrders',
      label: 'Orders',
      sortable: true,
      align: 'right',
    },
    {
      key: 'accountStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.accountStatus} showDot />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/sellers/${row.id}`);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#38479F] hover:bg-[#38479F]/8 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          View
        </button>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Seller Management"
      breadcrumbs={[{ label: 'Sellers' }]}
    >
      <div className="space-y-4">
        <div className="bg-white border border-[#E5E8F0] rounded-2xl p-4 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_28px_-8px_rgba(15,23,42,0.05)] flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search business, owner, location..."
            className="w-full sm:w-72"
          />
          <FilterDropdown
            label="Verification"
            value={verificationFilter}
            onChange={setVerificationFilter}
            options={['All', 'Verified', 'Pending', 'Rejected']}
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          pageSize={8}
          onRowClick={(row) => navigate(`/sellers/${row.id}`)}
        />
      </div>
    </AdminLayout>
  );
}
