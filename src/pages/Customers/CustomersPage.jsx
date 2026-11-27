import React, { useState, useMemo } from 'react';
import { Eye, Ban, CheckCircle2, Edit3, MapPin } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import DetailDrawer from '../../components/DetailDrawer';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function CustomersPage() {
  const { customers, updateCustomer, orders, tickets, globalSearch } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [blockTarget, setBlockTarget] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', phone: '', email: '' });

  const selectedCustomer = customers.find((c) => c.id === selectedId) || null;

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

  const customerOrders = useMemo(
    () =>
      selectedCustomer
        ? orders.filter((o) => o.customerId === selectedCustomer.id)
        : [],
    [orders, selectedCustomer]
  );

  const customerTickets = useMemo(
    () =>
      selectedCustomer
        ? tickets.filter((t) => t.userName === selectedCustomer.name)
        : [],
    [tickets, selectedCustomer]
  );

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
              setSelectedId(row.id);
            }}
            className="p-1.5 rounded-lg text-[#777D91] hover:text-[#38479F] hover:bg-[#38479F]/8"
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
          onRowClick={(row) => setSelectedId(row.id)}
        />
      </div>

      {/* Customer Detail Drawer */}
      <DetailDrawer
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedId(null)}
        title={selectedCustomer?.name || ''}
        subtitle={
          selectedCustomer
            ? `${selectedCustomer.id} • Registered ${formatDate(
                selectedCustomer.registrationDate
              )}`
            : ''
        }
        footer={
          selectedCustomer && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditForm({
                    name: selectedCustomer.name,
                    phone: selectedCustomer.phone,
                    email: selectedCustomer.email,
                  });
                  setEditOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#E8EAF1] bg-white rounded-lg"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Details
              </button>
              <button
                type="button"
                onClick={() => setBlockTarget(selectedCustomer)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg text-white ${
                  selectedCustomer.status === 'Active'
                    ? 'bg-[#DC4C4C] hover:bg-[#C13B3B]'
                    : 'bg-[#16A36A] hover:bg-[#128A59]'
                }`}
              >
                {selectedCustomer.status === 'Active'
                  ? 'Block Customer'
                  : 'Unblock Customer'}
              </button>
            </>
          )
        }
      >
        {selectedCustomer && (
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#F7F8FC] border border-[#E8EAF1]">
              <div>
                <p className="text-[#777D91]">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedCustomer.status} showDot />
                </div>
              </div>
              <div>
                <p className="text-[#777D91]">Total Orders</p>
                <p className="text-base font-bold text-[#20243A] mt-0.5 font-display">
                  {selectedCustomer.totalOrders}
                </p>
              </div>
              <div>
                <p className="text-[#777D91]">Total Spent</p>
                <p className="text-base font-bold text-[#16A36A] mt-0.5 font-display">
                  {formatCurrency(selectedCustomer.totalSpending)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-bold uppercase tracking-wider text-[#777D91] mb-2">
                Contact Information
              </h4>
              <div className="p-3.5 rounded-xl border border-[#E8EAF1] space-y-1.5">
                <p>
                  <span className="text-[#777D91]">Mobile:</span>{' '}
                  <span className="font-semibold">{selectedCustomer.phone}</span>
                </p>
                <p>
                  <span className="text-[#777D91]">Email:</span>{' '}
                  <span className="font-semibold">{selectedCustomer.email}</span>
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-bold uppercase tracking-wider text-[#777D91] mb-2">
                Saved Address Book
              </h4>
              <div className="space-y-2">
                {selectedCustomer.addresses.map((addr, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-[#E8EAF1] flex items-start gap-2"
                  >
                    <MapPin className="w-4 h-4 text-[#38479F] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#20243A]">{addr.label}</p>
                      <p className="text-[#777D91]">{addr.address}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold uppercase tracking-wider text-[#777D91] mb-2">
                Recent Order & Payment History
              </h4>
              {customerOrders.length === 0 ? (
                <p className="text-[#777D91]">No recent orders found.</p>
              ) : (
                <div className="space-y-2">
                  {customerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl border border-[#E8EAF1] flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-[#38479F]">{o.id}</p>
                        <p className="text-[#777D91]">
                          {o.sellerName} • {o.paymentMethod}
                        </p>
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

            <div>
              <h4 className="font-bold uppercase tracking-wider text-[#777D91] mb-2">
                Support & Complaints
              </h4>
              {customerTickets.length === 0 ? (
                <p className="text-[#777D91]">No support tickets raised.</p>
              ) : (
                <div className="space-y-2">
                  {customerTickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl border border-[#E8EAF1] flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-[#20243A]">{t.subject}</p>
                        <p className="text-[#777D91]">{t.id}</p>
                      </div>
                      <StatusBadge status={t.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Edit Customer Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Customer Details"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (selectedCustomer) {
              updateCustomer(
                selectedCustomer.id,
                editForm,
                'Customer details updated'
              );
            }
            setEditOpen(false);
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mobile</label>
            <input
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 text-xs font-semibold border border-[#E8EAF1] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>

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
