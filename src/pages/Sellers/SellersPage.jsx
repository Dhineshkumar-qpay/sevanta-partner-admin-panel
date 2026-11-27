import React, { useState, useMemo } from 'react';
import { Eye, CheckCircle2, XCircle, Ban, Store, Clock, FileCheck2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import DetailDrawer from '../../components/DetailDrawer';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';

export default function SellersPage() {
  const { sellers, updateSeller, orders, globalSearch } = useApp();
  const [search, setSearch] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const selectedSeller = sellers.find((s) => s.id === selectedId) || null;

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

  const sellerOrders = useMemo(
    () =>
      selectedSeller
        ? orders.filter((o) => o.sellerId === selectedSeller.id)
        : [],
    [orders, selectedSeller]
  );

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
            setSelectedId(row.id);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#38479F] hover:bg-[#38479F]/8"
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
          onRowClick={(row) => setSelectedId(row.id)}
        />
      </div>

      <DetailDrawer
        isOpen={Boolean(selectedSeller)}
        onClose={() => setSelectedId(null)}
        title={selectedSeller?.businessName || ''}
        subtitle={
          selectedSeller
            ? `${selectedSeller.id} • ${selectedSeller.category}`
            : ''
        }
        footer={
          selectedSeller && (
            <>
              {selectedSeller.verificationStatus !== 'Verified' && (
                <button
                  type="button"
                  onClick={() =>
                    setConfirmAction({
                      title: 'Approve Seller',
                      message: `Approve ${selectedSeller.businessName} for live orders?`,
                      variant: 'success',
                      confirmText: 'Approve Seller',
                      onConfirm: () =>
                        updateSeller(
                          selectedSeller.id,
                          { verificationStatus: 'Verified', accountStatus: 'Active' },
                          `${selectedSeller.businessName} approved`
                        ),
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-lg"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Approve
                </button>
              )}
              {selectedSeller.verificationStatus === 'Pending' && (
                <button
                  type="button"
                  onClick={() =>
                    setConfirmAction({
                      title: 'Reject Seller',
                      message: `Reject ${selectedSeller.businessName}?`,
                      variant: 'danger',
                      confirmText: 'Reject',
                      onConfirm: () =>
                        updateSeller(
                          selectedSeller.id,
                          { verificationStatus: 'Rejected' },
                          `${selectedSeller.businessName} rejected`
                        ),
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#DC4C4C] text-white rounded-lg"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Reject
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setConfirmAction({
                    title:
                      selectedSeller.accountStatus === 'Active'
                        ? 'Suspend Seller'
                        : 'Activate Seller',
                    message: `Change account status for ${selectedSeller.businessName}?`,
                    variant:
                      selectedSeller.accountStatus === 'Active'
                        ? 'danger'
                        : 'success',
                    confirmText:
                      selectedSeller.accountStatus === 'Active'
                        ? 'Suspend'
                        : 'Activate',
                    onConfirm: () => {
                      const next =
                        selectedSeller.accountStatus === 'Active'
                          ? 'Suspended'
                          : 'Active';
                      updateSeller(
                        selectedSeller.id,
                        { accountStatus: next },
                        `${selectedSeller.businessName} marked as ${next}`
                      );
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#E8EAF1] bg-white rounded-lg text-[#20243A]"
              >
                <Ban className="w-3.5 h-3.5" />
                {selectedSeller.accountStatus === 'Active'
                  ? 'Suspend'
                  : 'Activate'}
              </button>
            </>
          )
        }
      >
        {selectedSeller && (
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#F7F8FC] border border-[#E8EAF1]">
              <div>
                <p className="text-[#777D91]">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedSeller.accountStatus} showDot />
                </div>
              </div>
              <div>
                <p className="text-[#777D91]">Total Orders</p>
                <p className="text-base font-bold text-[#20243A] mt-0.5 font-display">
                  {selectedSeller.totalOrders}
                </p>
              </div>
              <div>
                <p className="text-[#777D91]">Gross Revenue</p>
                <p className="text-base font-bold text-[#16A36A] mt-0.5 font-display">
                  {formatCurrency(selectedSeller.revenue)}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E8EAF1] space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-[#777D91]">
                Business & Owner Details
              </h4>
              <p>
                <span className="text-[#777D91]">Owner:</span>{' '}
                <span className="font-semibold">{selectedSeller.ownerName}</span>
              </p>
              <p>
                <span className="text-[#777D91]">Phone / Email:</span>{' '}
                <span className="font-semibold">
                  {selectedSeller.phone} • {selectedSeller.email}
                </span>
              </p>
              <p>
                <span className="text-[#777D91]">Pickup Location:</span>{' '}
                <span className="font-semibold">{selectedSeller.location}</span>
              </p>
              <p className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#38479F]" />
                <span>Operating Hours: {selectedSeller.operatingHours}</span>
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#E8EAF1] space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-[#777D91]">
                Compliance Documents
              </h4>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-[#38479F]" />
                  GSTIN: {selectedSeller.gstin}
                </span>
                <StatusBadge status={selectedSeller.verificationStatus} />
              </div>
              <p className="text-[#777D91]">FSSAI / License: {selectedSeller.fssai}</p>
            </div>

            <div>
              <h4 className="font-bold uppercase tracking-wider text-[#777D91] mb-2">
                Recent Store Orders
              </h4>
              {sellerOrders.length === 0 ? (
                <p className="text-[#777D91]">No recent orders found.</p>
              ) : (
                <div className="space-y-2">
                  {sellerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl border border-[#E8EAF1] flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-[#38479F]">{o.id}</p>
                        <p className="text-[#777D91]">{o.customerName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(o.amount)}</p>
                        <StatusBadge status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DetailDrawer>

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
