import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Ban,
  Store,
  User,
  Phone,
  Mail,
  MapPin,
  Clock,
  FileCheck2,
  ShoppingBag,
  Wallet,
  ShieldCheck,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const TABS = ['Overview', 'Business & Compliance', 'Store Orders'];

export default function SellerDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { sellers, updateSeller, orders } = useApp();

  const seller = sellers.find((s) => s.id === id);
  const [activeTab, setActiveTab] = useState('Overview');
  const [confirmAction, setConfirmAction] = useState(null);

  const sellerOrders = useMemo(
    () => (seller ? orders.filter((o) => o.sellerId === seller.id) : []),
    [orders, seller]
  );

  if (!seller) {
    return (
      <AdminLayout
        title="Seller Not Found"
        breadcrumbs={[{ label: 'Sellers', to: '/sellers' }, { label: id }]}
      >
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-10 text-center">
          <p className="text-sm text-[#64748B]">
            Seller <strong className="text-[#15192C]">{id}</strong> could not be
            found.
          </p>
          <button
            type="button"
            onClick={() => navigate('/sellers')}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-xl hover:bg-[#2E3B87] cursor-pointer"
          >
            Back to Sellers
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={seller.businessName}
      breadcrumbs={[
        { label: 'Sellers', to: '/sellers' },
        { label: seller.id },
      ]}
    >
      <div className="space-y-5">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/sellers')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EAECEF] text-xs font-semibold text-[#525866] hover:text-[#15192C] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sellers
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {seller.verificationStatus !== 'Verified' && (
              <button
                type="button"
                onClick={() =>
                  setConfirmAction({
                    title: 'Approve Seller',
                    message: `Approve ${seller.businessName} for live orders?`,
                    variant: 'success',
                    confirmText: 'Approve Seller',
                    onConfirm: () =>
                      updateSeller(
                        seller.id,
                        {
                          verificationStatus: 'Verified',
                          accountStatus: 'Active',
                        },
                        `${seller.businessName} approved`
                      ),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#128A59] transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve Seller
              </button>
            )}

            {seller.verificationStatus === 'Pending' && (
              <button
                type="button"
                onClick={() =>
                  setConfirmAction({
                    title: 'Reject Seller',
                    message: `Reject ${seller.businessName}?`,
                    variant: 'danger',
                    confirmText: 'Reject',
                    onConfirm: () =>
                      updateSeller(
                        seller.id,
                        { verificationStatus: 'Rejected' },
                        `${seller.businessName} rejected`
                      ),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#DC4C4C] text-white rounded-xl hover:bg-[#C13B3B] transition-colors cursor-pointer"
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
                    seller.accountStatus === 'Active'
                      ? 'Suspend Seller'
                      : 'Activate Seller',
                  message: `Change account status for ${seller.businessName}?`,
                  variant:
                    seller.accountStatus === 'Active' ? 'danger' : 'success',
                  confirmText:
                    seller.accountStatus === 'Active' ? 'Suspend' : 'Activate',
                  onConfirm: () => {
                    const next =
                      seller.accountStatus === 'Active'
                        ? 'Suspended'
                        : 'Active';
                    updateSeller(
                      seller.id,
                      { accountStatus: next },
                      `${seller.businessName} marked as ${next}`
                    );
                  },
                })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                seller.accountStatus === 'Active'
                  ? 'border border-[#DC4C4C]/30 text-[#DC4C4C] bg-white hover:bg-[#DC4C4C]/5'
                  : 'bg-[#38479F] text-white hover:bg-[#2E3B87]'
              }`}
            >
              <Ban className="w-3.5 h-3.5" />
              {seller.accountStatus === 'Active' ? 'Suspend' : 'Activate'}
            </button>
          </div>
        </div>

        {/* Clean Seller Summary Card */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#38479F]/10 text-[#38479F] flex items-center justify-center shrink-0">
                <Store className="w-6 h-6" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[#15192C]">
                    {seller.businessName}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-[#F4F6FA] text-[#38479F] text-[11px] font-bold">
                    {seller.id}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#F8F9FB] border border-[#EAECEF] text-[#64748B] text-[11px] font-medium">
                    {seller.category}
                  </span>
                  <StatusBadge status={seller.verificationStatus} />
                  <StatusBadge status={seller.accountStatus} showDot />
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-2 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {seller.ownerName}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {seller.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {seller.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {seller.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[100px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Total Orders
                </p>
                <p className="text-base font-bold text-[#15192C] tabular-nums mt-0.5">
                  {formatNumber(seller.totalOrders)}
                </p>
              </div>
              <div className="px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[115px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Gross Revenue
                </p>
                <p className="text-base font-bold text-[#16A36A] tabular-nums mt-0.5">
                  {formatCurrency(seller.revenue)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 px-4 py-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] text-center min-w-[120px]">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Hours
                </p>
                <p className="text-xs font-bold text-[#38479F] mt-1.5 truncate">
                  {seller.operatingHours}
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
                        Total Store Orders
                      </p>
                      <p className="text-xl font-bold text-[#15192C] mt-1 tabular-nums">
                        {formatNumber(seller.totalOrders)}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-[#38479F]/10 text-[#38479F] flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">
                        Gross Store Revenue
                      </p>
                      <p className="text-xl font-bold text-[#16A36A] mt-1 tabular-nums">
                        {formatCurrency(seller.revenue)}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16A36A] flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">
                        KYC Verification
                      </p>
                      <div className="mt-1.5">
                        <StatusBadge status={seller.verificationStatus} />
                      </div>
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-[#F16E1C]/10 text-[#F16E1C] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Business & Owner Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Owner Name
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {seller.ownerName}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Contact Phone
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {seller.phone}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Business Email
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1 truncate">
                      {seller.email}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#EAECEF] bg-white">
                    <p className="text-[#64748B] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                      Operating Hours
                    </p>
                    <p className="font-semibold text-[#15192C] mt-1">
                      {seller.operatingHours}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Business & Compliance' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-[#EAECEF] bg-[#F8F9FB] space-y-3">
                  <h4 className="font-bold text-[#15192C] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#38479F]" />
                    Pickup & Store Location
                  </h4>
                  <div className="space-y-1.5">
                    <p className="text-[#64748B]">
                      Address:{' '}
                      <span className="font-semibold text-[#15192C]">
                        {seller.location}
                      </span>
                    </p>
                    <p className="text-[#64748B]">
                      Category:{' '}
                      <span className="font-semibold text-[#15192C]">
                        {seller.category}
                      </span>
                    </p>
                    <p className="text-[#64748B]">
                      Operating Hours:{' '}
                      <span className="font-semibold text-[#15192C]">
                        {seller.operatingHours}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#EAECEF] bg-[#F8F9FB] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-[#15192C] flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4 text-[#38479F]" />
                      Compliance Documents
                    </h4>
                    <StatusBadge status={seller.verificationStatus} />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[#64748B]">
                      GSTIN:{' '}
                      <span className="font-mono font-semibold text-[#15192C]">
                        {seller.gstin}
                      </span>
                    </p>
                    <p className="text-[#64748B]">
                      FSSAI / License:{' '}
                      <span className="font-mono font-semibold text-[#15192C]">
                        {seller.fssai}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Store Orders' && (
              <div className="divide-y divide-[#F1F3F7] border border-[#EAECEF] rounded-xl overflow-hidden">
                {sellerOrders.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#64748B]">
                    No recent orders found for this seller.
                  </p>
                ) : (
                  sellerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 bg-white hover:bg-[#FAFBFD] transition-colors text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#38479F]">#{o.id}</p>
                        <p className="text-[#64748B] mt-0.5">
                          {o.customerName}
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
          </div>
        </div>
      </div>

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
