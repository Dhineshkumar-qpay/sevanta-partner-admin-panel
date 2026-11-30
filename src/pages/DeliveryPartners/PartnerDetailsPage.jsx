import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Ban,
  Edit3,
  Star,
  Phone,
  Mail,
  MapPin,
  FileCheck2,
  Bike,
  Clock,
  TrendingUp,
  Wallet,
  Calendar,
  Landmark,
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
  maskAccountNumber,
} from '../../utils/formatters';

const TABS = [
  'Overview',
  'Personal Information',
  'Documents & Verification',
  'Vehicle Details',
  'Delivery History',
  'Earnings History',
  'Ratings & Reviews',
];

export default function PartnerDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { partners, updatePartner, orders } = useApp();

  const partner = partners.find((p) => p.id === id);
  const [activeTab, setActiveTab] = useState('Overview');
  const [confirmAction, setConfirmAction] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: partner?.name || '',
    phone: partner?.phone || '',
    zone: partner?.zone || '',
    vehicleNumber: partner?.vehicleNumber || '',
  });

  if (!partner) {
    return (
      <AdminLayout
        title="Partner Not Found"
        breadcrumbs={[
          { label: 'Delivery Partners', to: '/partners' },
          { label: id },
        ]}
      >
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-10 text-center">
          <p className="text-sm text-[#64748B]">
            Delivery partner <strong className="text-[#15192C]">{id}</strong> could not be found.
          </p>
          <button
            type="button"
            onClick={() => navigate('/partners')}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-xl hover:bg-[#2E3B87] cursor-pointer"
          >
            Back to Partners
          </button>
        </div>
      </AdminLayout>
    );
  }

  const partnerOrders = orders.filter((o) => o.partnerId === partner.id);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    updatePartner(partner.id, editForm, 'Partner details updated');
    setEditOpen(false);
  };

  return (
    <AdminLayout
      title={partner.name}
      breadcrumbs={[
        { label: 'Delivery Partners', to: '/partners' },
        { label: partner.id },
      ]}
    >
      <div className="space-y-5">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/partners')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EAECEF] text-xs font-semibold text-[#525866] hover:text-[#15192C] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Partners
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {partner.verificationStatus !== 'Verified' && (
              <button
                type="button"
                onClick={() =>
                  setConfirmAction({
                    title: 'Approve Delivery Partner',
                    message: `Approve KYC & documents for ${partner.name}?`,
                    variant: 'success',
                    confirmText: 'Approve Partner',
                    onConfirm: () =>
                      updatePartner(
                        partner.id,
                        { verificationStatus: 'Verified', accountStatus: 'Active' },
                        `${partner.name} approved & verified`
                      ),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#128A59] transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve Partner
              </button>
            )}

            {partner.verificationStatus === 'Pending' && (
              <button
                type="button"
                onClick={() =>
                  setConfirmAction({
                    title: 'Reject Partner Application',
                    message: `Reject verification for ${partner.name}?`,
                    variant: 'danger',
                    confirmText: 'Reject',
                    onConfirm: () =>
                      updatePartner(
                        partner.id,
                        { verificationStatus: 'Rejected' },
                        `${partner.name} marked as Rejected`
                      ),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#DC4C4C] text-white rounded-xl hover:bg-[#C13B3B] transition-colors cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject
              </button>
            )}

            {partner.accountStatus === 'Active' ? (
              <button
                type="button"
                onClick={() =>
                  setConfirmAction({
                    title: 'Suspend Partner',
                    message: `Suspend ${partner.name} from accepting new deliveries?`,
                    variant: 'danger',
                    confirmText: 'Suspend',
                    onConfirm: () =>
                      updatePartner(
                        partner.id,
                        { accountStatus: 'Suspended', onlineStatus: 'Offline' },
                        `${partner.name} suspended`
                      ),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#DC4C4C]/30 text-[#DC4C4C] bg-white rounded-xl hover:bg-[#DC4C4C]/5 transition-colors cursor-pointer"
              >
                <Ban className="w-3.5 h-3.5" />
                Suspend
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  updatePartner(
                    partner.id,
                    { accountStatus: 'Active' },
                    `${partner.name} activated`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-xl hover:bg-[#2E3B87] transition-colors cursor-pointer"
              >
                Activate Partner
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditForm({
                  name: partner.name,
                  phone: partner.phone,
                  zone: partner.zone,
                  vehicleNumber: partner.vehicleNumber,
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

        {/* Clean Profile Summary Card */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-14 h-14 rounded-2xl bg-[#38479F] text-white text-lg font-bold flex items-center justify-center">
                  {partner.avatar}
                </div>
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    partner.onlineStatus === 'Online'
                      ? 'bg-[#16A36A]'
                      : 'bg-[#94A3B8]'
                  }`}
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[#15192C]">
                    {partner.name}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-[#F4F6FA] text-[#38479F] text-[11px] font-bold">
                    {partner.id}
                  </span>
                  <StatusBadge status={partner.verificationStatus} />
                  <StatusBadge status={partner.onlineStatus} showDot />
                  <StatusBadge status={partner.accountStatus} />
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-2 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {partner.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {partner.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {partner.zone}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[100px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Deliveries
                </p>
                <p className="text-base font-bold text-[#15192C] tabular-nums mt-0.5">
                  {formatNumber(partner.totalDeliveries)}
                </p>
              </div>
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[100px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Rating
                </p>
                <p className="text-base font-bold text-[#15192C] tabular-nums mt-0.5 inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#E7A23B] text-[#E7A23B]" />
                  {partner.rating}
                </p>
              </div>
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[110px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Total Earned
                </p>
                <p className="text-base font-bold text-[#16A36A] tabular-nums mt-0.5">
                  {formatCurrency(partner.earningsTotal)}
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
                        On-Time Delivery Rate
                      </p>
                      <p className="text-xl font-bold text-[#16A36A] mt-1 tabular-nums">
                        {partner.onTimeRate}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16A36A] flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">
                        Order Acceptance Rate
                      </p>
                      <p className="text-xl font-bold text-[#38479F] mt-1 tabular-nums">
                        {partner.acceptanceRate}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-[#38479F]/10 text-[#38479F] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">
                        This Month Earnings
                      </p>
                      <p className="text-xl font-bold text-[#15192C] mt-1 tabular-nums">
                        {formatCurrency(partner.earningsMonth)}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-[#F16E1C]/10 text-[#F16E1C] flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Quick Profile Snapshot */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B]">Assigned Vehicle</p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {partner.vehicleType} • {partner.vehicleNumber}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B]">Operating City & Zone</p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {partner.city} — {partner.zone}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B]">Registered Since</p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {formatDate(partner.registrationDate)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Personal Information' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {[
                  { label: 'Partner ID', value: partner.id, icon: ShieldCheck },
                  { label: 'Full Name', value: partner.name, icon: CheckCircle2 },
                  { label: 'Mobile Number', value: partner.phone, icon: Phone },
                  {
                    label: 'City & Zone',
                    value: `${partner.city} — ${partner.zone}`,
                    icon: MapPin,
                  },
                  {
                    label: 'Bank Account',
                    value: `${maskAccountNumber(partner.bankAccount)} (${partner.ifsc})`,
                    icon: Landmark,
                  },
                  {
                    label: 'Joined Date',
                    value: formatDate(partner.registrationDate),
                    icon: Calendar,
                  },
                ].map((item) => {
                  const ItemIcon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#EAECEF] text-[#64748B] flex items-center justify-center shrink-0">
                        <ItemIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[#64748B] font-medium">
                          {item.label}
                        </p>
                        <p className="font-semibold text-[#15192C] mt-0.5">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'Documents & Verification' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Aadhaar Card',
                    number: partner.aadhaar || 'XXXX-XXXX-4521',
                  },
                  {
                    title: 'PAN Card',
                    number: partner.pan || 'ABCDE1234F',
                  },
                  {
                    title: 'Driving License',
                    number: partner.dlNumber || 'KA01-2020001234',
                  },
                ].map((doc) => (
                  <div
                    key={doc.title}
                    className="p-4 rounded-xl border border-[#EAECEF] bg-[#F8F9FB] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#15192C] inline-flex items-center gap-1.5">
                        <FileCheck2 className="w-4 h-4 text-[#38479F]" />
                        {doc.title}
                      </span>
                      <StatusBadge status={partner.verificationStatus} />
                    </div>
                    <p className="text-xs text-[#64748B] font-mono">
                      ID: {doc.number}
                    </p>
                    <div className="h-24 rounded-lg border border-dashed border-[#CBD5E1] bg-white flex items-center justify-center text-[11px] text-[#94A3B8]">
                      Document Scan Preview
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'Vehicle Details' && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs">
                <div className="w-11 h-11 rounded-xl bg-[#38479F]/10 text-[#38479F] flex items-center justify-center shrink-0">
                  <Bike className="w-5 h-5" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 w-full">
                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF]">
                    <p className="text-[#64748B]">Vehicle Type</p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {partner.vehicleType}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF]">
                    <p className="text-[#64748B]">Model</p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {partner.vehicleModel || 'Standard Fleet'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF]">
                    <p className="text-[#64748B]">Registration Number</p>
                    <p className="font-semibold text-[#15192C] font-mono mt-1">
                      {partner.vehicleNumber}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Delivery History' && (
              <div className="divide-y divide-[#F1F3F7] border border-[#EAECEF] rounded-xl overflow-hidden">
                {partnerOrders.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#64748B]">
                    No recent orders recorded.
                  </p>
                ) : (
                  partnerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 bg-white hover:bg-[#FAFBFD] transition-colors text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#38479F]">#{o.id}</p>
                        <p className="text-[#64748B] mt-0.5">
                          {o.sellerName} → {o.customerName}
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

            {activeTab === 'Earnings History' && (
              <div className="divide-y divide-[#F1F3F7] border border-[#EAECEF] rounded-xl overflow-hidden text-xs">
                <div className="flex items-center justify-between px-4 py-3.5 bg-white">
                  <span className="font-semibold text-[#15192C]">
                    Week 4 Settlement (Nov 2026)
                  </span>
                  <span className="font-bold text-[#16A36A] tabular-nums">
                    {formatCurrency(12400)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5 bg-white">
                  <span className="font-semibold text-[#15192C]">
                    Week 3 Settlement (Nov 2026)
                  </span>
                  <span className="font-bold text-[#16A36A] tabular-nums">
                    {formatCurrency(11250)}
                  </span>
                </div>
              </div>
            )}

            {activeTab === 'Ratings & Reviews' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-[#EAECEF] bg-[#F8F9FB]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#15192C]">
                      Ananya Sharma
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-[#C2780E] font-bold">
                      <Star className="w-3 h-3 fill-[#E7A23B] text-[#E7A23B]" />{' '}
                      5.0
                    </span>
                  </div>
                  <p className="text-[#64748B] mt-2 leading-relaxed">
                    Very polite and delivered the organic groceries ahead of ETA.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-[#EAECEF] bg-[#F8F9FB]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#15192C]">
                      Siddharth Joshi
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-[#C2780E] font-bold">
                      <Star className="w-3 h-3 fill-[#E7A23B] text-[#E7A23B]" />{' '}
                      4.8
                    </span>
                  </div>
                  <p className="text-[#64748B] mt-2 leading-relaxed">
                    Handled fragile package carefully and called on arrival.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Partner Details"
        size="sm"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1">
              Full Name
            </label>
            <input
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl focus:outline-none focus:bg-white focus:border-[#38479F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1">
              Mobile Number
            </label>
            <input
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl focus:outline-none focus:bg-white focus:border-[#38479F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1">
              Operating Zone
            </label>
            <input
              value={editForm.zone}
              onChange={(e) => setEditForm({ ...editForm, zone: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl focus:outline-none focus:bg-white focus:border-[#38479F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1">
              Vehicle Number
            </label>
            <input
              value={editForm.vehicleNumber}
              onChange={(e) =>
                setEditForm({ ...editForm, vehicleNumber: e.target.value })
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
