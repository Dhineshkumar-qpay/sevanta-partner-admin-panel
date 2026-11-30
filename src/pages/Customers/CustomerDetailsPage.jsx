import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Edit3,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ShoppingBag,
  Wallet,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';
import {
  formatCurrency,
  formatDate,
  formatNumber,
} from '../../utils/formatters';

const TABS = [
  'Overview',
  'Saved Addresses',
  'Order History',
  'Support Tickets',
];

export default function CustomerDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, updateCustomer, orders, tickets } = useApp();

  const customer = customers.find((c) => c.id === id);
  const [activeTab, setActiveTab] = useState('Overview');
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: customer?.name || '',
    phone: customer?.phone || '',
    email: customer?.email || '',
  });

  const customerOrders = useMemo(
    () => (customer ? orders.filter((o) => o.customerId === customer.id) : []),
    [orders, customer]
  );

  const customerTickets = useMemo(
    () =>
      customer ? tickets.filter((t) => t.userName === customer.name) : [],
    [tickets, customer]
  );

  if (!customer) {
    return (
      <AdminLayout
        title="Customer Not Found"
        breadcrumbs={[
          { label: 'Customers', to: '/customers' },
          { label: id },
        ]}
      >
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-10 text-center">
          <p className="text-sm text-[#64748B]">
            Customer <strong className="text-[#15192C]">{id}</strong> could not
            be found.
          </p>
          <button
            type="button"
            onClick={() => navigate('/customers')}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-xl hover:bg-[#2E3B87] cursor-pointer"
          >
            Back to Customers
          </button>
        </div>
      </AdminLayout>
    );
  }

  const handleSaveEdit = (e) => {
    e.preventDefault();
    updateCustomer(customer.id, editForm, 'Customer details updated');
    setEditOpen(false);
  };

  return (
    <AdminLayout
      title={customer.name}
      breadcrumbs={[
        { label: 'Customers', to: '/customers' },
        { label: customer.id },
      ]}
    >
      <div className="space-y-5">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/customers')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EAECEF] text-xs font-semibold text-[#525866] hover:text-[#15192C] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Customers
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBlockConfirmOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                customer.status === 'Active'
                  ? 'border border-[#DC4C4C]/30 text-[#DC4C4C] bg-white hover:bg-[#DC4C4C]/5'
                  : 'bg-[#16A36A] text-white hover:bg-[#128A59]'
              }`}
            >
              {customer.status === 'Active' ? (
                <>
                  <Ban className="w-3.5 h-3.5" />
                  Block Customer
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Unblock Customer
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditForm({
                  name: customer.name,
                  phone: customer.phone,
                  email: customer.email,
                });
                setEditOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#EAECEF] bg-white text-[#15192C] rounded-xl hover:bg-[#F8F9FB] transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#38479F]" />
              Edit Details
            </button>
          </div>
        </div>

        {/* Clean Customer Summary Card */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F16E1C]/12 text-[#F16E1C] text-lg font-bold flex items-center justify-center shrink-0">
                {customer.avatar}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[#15192C]">
                    {customer.name}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-[#F4F6FA] text-[#38479F] text-[11px] font-bold">
                    {customer.id}
                  </span>
                  <StatusBadge status={customer.status} showDot />
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-2 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {customer.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {customer.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                    Joined {formatDate(customer.registrationDate)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[100px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Total Orders
                </p>
                <p className="text-base font-bold text-[#15192C] tabular-nums mt-0.5">
                  {formatNumber(customer.totalOrders)}
                </p>
              </div>
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[110px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Total Spent
                </p>
                <p className="text-base font-bold text-[#16A36A] tabular-nums mt-0.5">
                  {formatCurrency(customer.totalSpending)}
                </p>
              </div>
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[100px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Saved Places
                </p>
                <p className="text-base font-bold text-[#38479F] tabular-nums mt-0.5">
                  {customer.addresses?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Tabbed Details Card */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          {/* Underline Tab Header */}
          <div className="px-4 border-b border-[#EAECEF] bg-[#FAFBFD] flex overflow-x-auto gap-1">
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3.5 py-3.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#38479F] text-[#38479F]'
                      : 'border-transparent text-[#64748B] hover:text-[#15192C]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {activeTab === 'Overview' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">
                        Completed Orders
                      </p>
                      <p className="text-xl font-bold text-[#15192C] mt-1 tabular-nums">
                        {formatNumber(customer.totalOrders)}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-[#38479F]/10 text-[#38479F] flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">
                        Lifetime Spend
                      </p>
                      <p className="text-xl font-bold text-[#16A36A] mt-1 tabular-nums">
                        {formatCurrency(customer.totalSpending)}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16A36A] flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">
                        Support Tickets
                      </p>
                      <p className="text-xl font-bold text-[#F16E1C] mt-1 tabular-nums">
                        {customerTickets.length}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-[#F16E1C]/10 text-[#F16E1C] flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Contact Information Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Customer ID
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {customer.id}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Mobile Number
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {customer.phone}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Email Address
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1 truncate">
                      {customer.email}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Registered Date
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {formatDate(customer.registrationDate)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Saved Addresses' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {!customer.addresses || customer.addresses.length === 0 ? (
                  <p className="text-[#64748B]">No saved addresses found.</p>
                ) : (
                  customer.addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-[#EAECEF] bg-[#F8F9FB] flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#EAECEF] text-[#38479F] flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-[#15192C]">{addr.label}</p>
                        <p className="text-[#64748B] mt-1 leading-relaxed">
                          {addr.address}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'Order History' && (
              <div className="divide-y divide-[#F1F3F7] border border-[#EAECEF] rounded-xl overflow-hidden">
                {customerOrders.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#64748B]">
                    No recent orders found for this customer.
                  </p>
                ) : (
                  customerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 bg-white hover:bg-[#FAFBFD] transition-colors text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#38479F]">#{o.id}</p>
                        <p className="text-[#64748B] mt-0.5">
                          {o.sellerName} • {o.paymentMethod}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold tabular-nums text-[#15192C]">
                          {formatCurrency(o.amount)}
                        </span>
                        <StatusBadge status={o.status} showDot />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'Support Tickets' && (
              <div className="divide-y divide-[#F1F3F7] border border-[#EAECEF] rounded-xl overflow-hidden">
                {customerTickets.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#64748B]">
                    No support tickets raised by this customer.
                  </p>
                ) : (
                  customerTickets.map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 bg-white hover:bg-[#FAFBFD] transition-colors text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#15192C]">
                          {t.subject}
                        </p>
                        <p className="text-[#64748B] mt-0.5">{t.id}</p>
                      </div>
                      <StatusBadge status={t.status} />
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Customer Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Customer Details"
        size="sm"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1">
              Full Name
            </label>
            <input
              value={editForm.name}
              onChange={(e) =>
                setEditForm({ ...editForm, name: e.target.value })
              }
              className="w-full px-3 py-2 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl focus:outline-none focus:bg-white focus:border-[#38479F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1">
              Mobile Number
            </label>
            <input
              value={editForm.phone}
              onChange={(e) =>
                setEditForm({ ...editForm, phone: e.target.value })
              }
              className="w-full px-3 py-2 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl focus:outline-none focus:bg-white focus:border-[#38479F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1">
              Email Address
            </label>
            <input
              value={editForm.email}
              onChange={(e) =>
                setEditForm({ ...editForm, email: e.target.value })
              }
              className="w-full px-3 py-2 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl focus:outline-none focus:bg-white focus:border-[#38479F]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-[#525866] border border-[#EAECEF] rounded-xl hover:bg-[#F8F9FB] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-xl hover:bg-[#2E3B87] cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={blockConfirmOpen}
        onClose={() => setBlockConfirmOpen(false)}
        title={
          customer.status === 'Active'
            ? 'Block Customer Account'
            : 'Unblock Customer Account'
        }
        message={`Are you sure you want to ${
          customer.status === 'Active' ? 'block' : 'unblock'
        } ${customer.name}?`}
        variant={customer.status === 'Active' ? 'danger' : 'success'}
        confirmText={customer.status === 'Active' ? 'Block' : 'Unblock'}
        onConfirm={() => {
          const next = customer.status === 'Active' ? 'Blocked' : 'Active';
          updateCustomer(
            customer.id,
            { status: next },
            `${customer.name} marked as ${next}`
          );
        }}
      />
    </AdminLayout>
  );
}
