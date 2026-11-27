import React, { useState, useMemo } from 'react';
import {
  Plus,
  Edit3,
  Power,
  Users,
  MapPin,
  Radar,
  IndianRupee,
  CheckCircle2,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/StatCard';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';

export default function ServiceAreasPage() {
  const { serviceAreas, addServiceArea, updateServiceArea } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState(null);

  const [form, setForm] = useState({
    name: '',
    city: 'Bengaluru',
    radiusKm: 5,
    deliveryCharge: 45,
    minOrderAmount: 199,
  });

  const filteredAreas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return serviceAreas.filter((area) => {
      const matchesSearch =
        !q ||
        area.name.toLowerCase().includes(q) ||
        area.city.toLowerCase().includes(q) ||
        area.id.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || area.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [serviceAreas, search, statusFilter]);

  const enabledCount = serviceAreas.filter((a) => a.status === 'Enabled').length;
  const totalPartners = serviceAreas.reduce((s, a) => s + a.activePartners, 0);
  const avgCharge = Math.round(
    serviceAreas.reduce((s, a) => s + a.deliveryCharge, 0) /
      Math.max(1, serviceAreas.length)
  );

  const openAdd = () => {
    setEditingArea(null);
    setForm({
      name: '',
      city: 'Bengaluru',
      radiusKm: 5,
      deliveryCharge: 45,
      minOrderAmount: 199,
    });
    setModalOpen(true);
  };

  const openEdit = (area) => {
    setEditingArea(area);
    setForm({
      name: area.name,
      city: area.city,
      radiusKm: area.radiusKm,
      deliveryCharge: area.deliveryCharge,
      minOrderAmount: area.minOrderAmount,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingArea) {
      updateServiceArea(
        editingArea.id,
        {
          ...form,
          radiusKm: Number(form.radiusKm),
          deliveryCharge: Number(form.deliveryCharge),
          minOrderAmount: Number(form.minOrderAmount),
        },
        `Service area "${form.name}" updated`
      );
    } else {
      addServiceArea({
        ...form,
        radiusKm: Number(form.radiusKm),
        deliveryCharge: Number(form.deliveryCharge),
        minOrderAmount: Number(form.minOrderAmount),
        status: 'Enabled',
        center: [
          12.9716 + (Math.random() - 0.5) * 0.05,
          77.5946 + (Math.random() - 0.5) * 0.05,
        ],
        color: '#38479F',
      });
    }
    setModalOpen(false);
  };

  return (
    <AdminLayout
      title="Service Area Management"
      breadcrumbs={[{ label: 'Management' }, { label: 'Service Areas' }]}
    >
      <div className="space-y-5">
        {/* Clean Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-[#64748B]">
            Delivery coverage radii, base charges, and minimum order thresholds
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search zone or city..."
              className="w-full sm:w-56"
            />
            <FilterDropdown
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={['All', 'Enabled', 'Disabled']}
            />
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#38479F] text-white hover:bg-[#2E3B87] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Service Area
            </button>
          </div>
        </div>

        {/* Summary KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Service Zones"
            value={serviceAreas.length}
            growth="4 zones"
            trend="up"
            comparison="Bengaluru Metro"
            icon={Radar}
            highlighted
          />
          <StatCard
            title="Active Zones"
            value={enabledCount}
            growth={`${Math.round((enabledCount / Math.max(1, serviceAreas.length)) * 100)}%`}
            trend="up"
            comparison="currently live"
            icon={CheckCircle2}
            accentColor="success"
          />
          <StatCard
            title="Assigned Partners"
            value={totalPartners}
            growth="12%"
            trend="up"
            comparison="vs last month"
            icon={Users}
            accentColor="orange"
          />
          <StatCard
            title="Avg. Delivery Fee"
            value={formatCurrency(avgCharge)}
            growth="5.0%"
            trend="up"
            comparison="base tariff"
            icon={IndianRupee}
            accentColor="blue"
          />
        </div>

        {/* Clean Professional Zone Cards Grid */}
        {filteredAreas.length === 0 ? (
          <div className="bg-white border border-[#EAECEF] rounded-2xl">
            <EmptyState
              icon={MapPin}
              title="No service areas found"
              description="Try clearing your search or status filter."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredAreas.map((area) => {
              const isEnabled = area.status === 'Enabled';
              return (
                <div
                  key={area.id}
                  className="bg-white border border-[#EAECEF] rounded-2xl overflow-hidden hover:border-[#D5DAE5] transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="p-5 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isEnabled
                              ? 'bg-[#38479F]/[0.08] text-[#38479F]'
                              : 'bg-[#F4F6FA] text-[#94A3B8]'
                          }`}
                        >
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-[#64748B]">
                              {area.id}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#F4F6FA] text-[#525866]">
                              {area.radiusKm} km radius
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-[#15192C] font-display truncate mt-0.5">
                            {area.name}
                          </h3>
                          <p className="text-xs text-[#64748B]">{area.city}</p>
                        </div>
                      </div>

                      <StatusBadge status={area.status} showDot />
                    </div>

                    {/* 3 Clean Metric Tiles */}
                    <div className="grid grid-cols-3 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF]">
                        <p className="text-[10px] font-medium text-[#64748B]">
                          Delivery Fee
                        </p>
                        <p className="text-sm font-bold text-[#15192C] tabular-nums mt-1">
                          {formatCurrency(area.deliveryCharge)}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF]">
                        <p className="text-[10px] font-medium text-[#64748B]">
                          Min. Order
                        </p>
                        <p className="text-sm font-bold text-[#15192C] tabular-nums mt-1">
                          {formatCurrency(area.minOrderAmount)}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF]">
                        <p className="text-[10px] font-medium text-[#64748B]">
                          Partners
                        </p>
                        <p className="text-sm font-bold text-[#15192C] tabular-nums mt-1 inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#38479F]" />
                          {area.activePartners}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="px-5 py-3 bg-[#FAFBFD] border-t border-[#F1F3F7] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(area)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#15192C] bg-white border border-[#EAECEF] hover:border-[#38479F]/40 hover:text-[#38479F] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Zone
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next = isEnabled ? 'Disabled' : 'Enabled';
                        updateServiceArea(
                          area.id,
                          { status: next },
                          `${area.name} ${next.toLowerCase()}`
                        );
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isEnabled
                          ? 'text-[#D95E12] bg-[#F16E1C]/10 hover:bg-[#F16E1C]/18'
                          : 'text-[#16A36A] bg-emerald-50 hover:bg-emerald-100'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {isEnabled ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingArea ? 'Edit Service Area' : 'Add Service Area'}
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Zone Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Electronic City Phase 1"
              className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Radius (km)
              </label>
              <input
                type="number"
                step="0.5"
                value={form.radiusKm}
                onChange={(e) => setForm({ ...form, radiusKm: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Delivery Charge (₹)
              </label>
              <input
                type="number"
                value={form.deliveryCharge}
                onChange={(e) =>
                  setForm({ ...form, deliveryCharge: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Minimum Order Amount (₹)
            </label>
            <input
              type="number"
              value={form.minOrderAmount}
              onChange={(e) =>
                setForm({ ...form, minOrderAmount: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#EAECEF] rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold border border-[#EAECEF] rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-xl"
            >
              {editingArea ? 'Update Zone' : 'Create Zone'}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
