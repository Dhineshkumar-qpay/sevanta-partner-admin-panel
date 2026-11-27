import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Star, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { formatDate, exportToCSV } from '../../utils/formatters';

export default function PartnersPage() {
  const { partners, globalSearch } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('All');
  const [onlineFilter, setOnlineFilter] = useState('All');
  const [vehicleFilter, setVehicleFilter] = useState('All');

  const filteredPartners = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return partners.filter((p) => {
      const matchesSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q);
      const matchesVerification =
        verificationFilter === 'All' || p.verificationStatus === verificationFilter;
      const matchesOnline =
        onlineFilter === 'All' || p.onlineStatus === onlineFilter;
      const matchesVehicle =
        vehicleFilter === 'All' || p.vehicleType === vehicleFilter;
      return (
        matchesSearch &&
        matchesVerification &&
        matchesOnline &&
        matchesVehicle
      );
    });
  }, [partners, search, globalSearch, verificationFilter, onlineFilter, vehicleFilter]);

  const columns = [
    {
      key: 'id',
      label: 'Partner ID',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#15192C]">{row.id}</span>
      ),
    },
    {
      key: 'name',
      label: 'Partner',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#38479F]/10 text-[#38479F] text-xs font-bold flex items-center justify-center shrink-0">
            {row.avatar}
          </div>
          <div>
            <p className="font-semibold text-[#20243A] text-sm">{row.name}</p>
            <p className="text-[11px] text-[#777D91]">{row.zone}</p>
          </div>
        </div>
      ),
    },
    { key: 'phone', label: 'Mobile Number' },
    {
      key: 'vehicleType',
      label: 'Vehicle Type',
      sortable: true,
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-[#20243A]">{row.vehicleType}</p>
          <p className="text-[11px] text-[#777D91]">{row.vehicleNumber}</p>
        </div>
      ),
    },
    {
      key: 'verificationStatus',
      label: 'Verification',
      render: (row) => <StatusBadge status={row.verificationStatus} />,
    },
    {
      key: 'onlineStatus',
      label: 'Availability',
      render: (row) => <StatusBadge status={row.onlineStatus} showDot />,
    },
    {
      key: 'totalDeliveries',
      label: 'Deliveries',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold">{row.totalDeliveries}</span>
      ),
    },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#20243A]">
          <Star className="w-3.5 h-3.5 fill-[#E7A23B] text-[#E7A23B]" />
          {row.rating}
        </span>
      ),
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
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/partners/${row.id}`);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#38479F] hover:bg-[#38479F]/8 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          Profile
        </button>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Delivery Partners"
      breadcrumbs={[{ label: 'Delivery Partners' }]}
    >
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="bg-white border border-[#E5E8F0] rounded-2xl p-4 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_28px_-8px_rgba(15,23,42,0.05)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search name, phone, or Partner ID..."
              className="w-full sm:w-64"
            />
            <FilterDropdown
              label="Verification"
              value={verificationFilter}
              onChange={setVerificationFilter}
              options={['All', 'Verified', 'Pending', 'Rejected']}
            />
            <FilterDropdown
              label="Status"
              value={onlineFilter}
              onChange={setOnlineFilter}
              options={['All', 'Online', 'Offline']}
            />
            <FilterDropdown
              label="Vehicle"
              value={vehicleFilter}
              onChange={setVehicleFilter}
              options={[
                'All',
                'Two-Wheeler',
                'EV Scooter',
                'Three-Wheeler',
                'Mini Truck',
              ]}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                exportToCSV('sevanta-delivery-partners.csv', filteredPartners, [
                  { key: 'id', label: 'Partner ID' },
                  { key: 'name', label: 'Partner Name' },
                  { key: 'phone', label: 'Mobile' },
                  { key: 'vehicleType', label: 'Vehicle Type' },
                  { key: 'verificationStatus', label: 'Verification' },
                  { key: 'onlineStatus', label: 'Online Status' },
                  { key: 'totalDeliveries', label: 'Total Deliveries' },
                  { key: 'rating', label: 'Rating' },
                ]);
                toast.success('Delivery partners exported to CSV');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E8EAF1] bg-white text-[#20243A] hover:bg-[#F7F8FC] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => navigate('/partners/add')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#38479F] text-white hover:bg-[#2E3B87] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Partner
            </button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredPartners}
          pageSize={8}
          onRowClick={(row) => navigate(`/partners/${row.id}`)}
        />
      </div>
    </AdminLayout>
  );
}
