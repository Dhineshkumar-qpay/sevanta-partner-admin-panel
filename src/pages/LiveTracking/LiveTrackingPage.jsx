import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Navigation,
  Clock,
  Bike,
  User,
  Radio,
  AlertTriangle,
  Search,
  Store,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import MapView from '../../components/MapView';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { formatNumber } from '../../utils/formatters';

const FILTER_TABS = [
  'All Deliveries',
  'Pickup Pending',
  'Picked Up',
  'Out for Delivery',
  'Delayed Deliveries',
];

export default function LiveTrackingPage() {
  const { orders, partners } = useApp();
  const [filter, setFilter] = useState('All Deliveries');
  const [queueSearch, setQueueSearch] = useState('');

  const trackableOrders = useMemo(() => {
    return orders.filter(
      (o) => !['Delivered', 'Cancelled', 'Failed Delivery'].includes(o.status)
    );
  }, [orders]);

  const countForTab = (tab) => {
    if (tab === 'All Deliveries') return trackableOrders.length;
    if (tab === 'Pickup Pending')
      return trackableOrders.filter(
        (o) => o.status === 'Order Placed' || o.status === 'Partner Assigned'
      ).length;
    if (tab === 'Picked Up')
      return trackableOrders.filter((o) => o.status === 'Order Picked Up').length;
    if (tab === 'Out for Delivery')
      return trackableOrders.filter((o) => o.status === 'Out for Delivery').length;
    if (tab === 'Delayed Deliveries')
      return trackableOrders.filter((o) => o.status === 'Delayed').length;
    return 0;
  };

  const filteredOrders = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return trackableOrders.filter((o) => {
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.partnerName.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (filter === 'All Deliveries') return true;
      if (filter === 'Pickup Pending')
        return o.status === 'Order Placed' || o.status === 'Partner Assigned';
      if (filter === 'Picked Up') return o.status === 'Order Picked Up';
      if (filter === 'Out for Delivery') return o.status === 'Out for Delivery';
      if (filter === 'Delayed Deliveries') return o.status === 'Delayed';
      return true;
    });
  }, [trackableOrders, filter, queueSearch]);

  const [selectedOrderId, setSelectedOrderId] = useState(
    trackableOrders[0]?.id || null
  );

  const selectedOrder =
    filteredOrders.find((o) => o.id === selectedOrderId) ||
    filteredOrders[0] ||
    null;

  const onlinePartnerCount = partners.filter(
    (p) => p.onlineStatus === 'Online'
  ).length;
  const outForDeliveryCount = countForTab('Out for Delivery');
  const delayedCount = countForTab('Delayed Deliveries');

  const mapCenter = selectedOrder
    ? selectedOrder.partnerCoords
    : [12.9716, 77.5946];

  const mapMarkers = useMemo(() => {
    const list = [];
    filteredOrders.forEach((order) => {
      const isSelected = selectedOrder?.id === order.id;
      list.push({
        id: `dp-${order.id}`,
        position: order.partnerCoords,
        type: isSelected ? 'selectedPartner' : 'partner',
        title: `${order.id} • ${order.partnerName}`,
        onClick: () => setSelectedOrderId(order.id),
        popupHtml: `<div style="font-family:Poppins,sans-serif;font-size:12px;line-height:1.4;">
          <div style="font-weight:700;color:#38479F;">#${order.id}</div>
          <div style="font-weight:600;color:#15192C;">${order.partnerName}</div>
          <div style="color:#64748B;">${order.status} • ETA ${order.eta}</div>
        </div>`,
      });

      if (isSelected) {
        list.push({
          id: `pickup-${order.id}`,
          position: order.pickupCoords,
          type: 'pickup',
          title: `Pickup: ${order.sellerName}`,
          popupHtml: `<div style="font-family:Poppins,sans-serif;font-size:12px;line-height:1.4;">
            <div style="font-weight:700;color:#F16E1C;">Pickup: ${order.sellerName}</div>
            <div style="color:#475569;">${order.pickupAddress}</div>
          </div>`,
        });
        list.push({
          id: `drop-${order.id}`,
          position: order.deliveryCoords,
          type: 'drop',
          title: `Drop: ${order.customerName}`,
          popupHtml: `<div style="font-family:Poppins,sans-serif;font-size:12px;line-height:1.4;">
            <div style="font-weight:700;color:#16A36A;">Drop: ${order.customerName}</div>
            <div style="color:#475569;">${order.deliveryAddress}</div>
          </div>`,
        });
      }
    });
    return list;
  }, [filteredOrders, selectedOrder]);

  const mapPolylines = useMemo(() => {
    if (!selectedOrder) return [];
    return [
      {
        positions: [
          selectedOrder.pickupCoords,
          selectedOrder.partnerCoords,
          selectedOrder.deliveryCoords,
        ],
        color: '#38479F',
        weight: 8,
        opacity: 0.16,
      },
      {
        positions: [selectedOrder.pickupCoords, selectedOrder.partnerCoords],
        color: '#38479F',
        weight: 3.5,
        opacity: 0.9,
      },
      {
        positions: [selectedOrder.partnerCoords, selectedOrder.deliveryCoords],
        color: '#38479F',
        weight: 3.5,
        dashed: true,
        opacity: 0.9,
      },
    ];
  }, [selectedOrder]);

  return (
    <AdminLayout
      title="Live Delivery Tracking"
      breadcrumbs={[{ label: 'Operations' }, { label: 'Live Tracking' }]}
    >
      <div className="space-y-5">
        {/* Top Fleet Telemetry KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 xl:grid-cols-4 gap-4">
          <StatCard
            title="Active Deliveries"
            value={formatNumber(trackableOrders.length)}
            comparison="across Bengaluru metro"
            icon={Navigation}
            highlighted
          />
          <StatCard
            title="Out for Delivery"
            value={formatNumber(outForDeliveryCount)}
            comparison="en route to customer"
            icon={Bike}
            accentColor="orange"
          />
          <StatCard
            title="Delayed Deliveries"
            value={formatNumber(delayedCount)}
            comparison="requires attention"
            icon={AlertTriangle}
            accentColor="danger"
          />
          <StatCard
            title="Online Partners"
            value={formatNumber(onlinePartnerCount)}
            comparison="GPS telemetry active"
            icon={Radio}
            accentColor="success"
          />
        </div>

        {/* Filter Pills + Queue Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="bg-white border border-[#EAECEF] rounded-2xl p-1.5 flex flex-wrap items-center gap-1">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab;
              const count = countForTab(tab);
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${active
                    ? 'bg-[#38479F] text-white shadow-[0_4px_12px_rgba(56,71,159,0.24)]'
                    : 'text-[#64748B] hover:text-[#15192C] hover:bg-[#F8F9FB]'
                    }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${active
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F1F3F9] text-[#64748B]'
                      }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queueSearch}
              onChange={(e) => setQueueSearch(e.target.value)}
              placeholder="Filter Order ID, rider, or customer..."
              className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-white border border-[#EAECEF] rounded-xl text-[#15192C] placeholder-[#94A3B8] focus:outline-none focus:border-[#38479F] focus:ring-2 focus:ring-[#38479F]/10"
            />
          </div>
        </div>

        {/* Map + Right Dispatch Panel */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Interactive Map Card */}
          <div className="xl:col-span-7 rounded-2xl overflow-hidden border border-[#EAECEF] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            {/* Map Header Bar */}
            <div className="px-5 py-3.5 border-b border-[#EAECEF] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  LIVE RADAR
                </span>
                <span className="text-xs font-semibold text-[#15192C]">
                  Bengaluru Metro Fleet
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38479F]" />
                  Partner
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F16E1C]" />
                  Pickup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16A36A]" />
                  Drop
                </span>
              </div>
            </div>

            <div className="relative">
              <MapView
                center={mapCenter}
                zoom={13}
                className="h-[500px] w-full"
                markers={mapMarkers}
                polylines={mapPolylines}
              />

              {/* Floating Active Route HUD Pill */}
              {selectedOrder && (
                <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-[400] px-3.5 py-2 rounded-xl bg-white/95 backdrop-blur-md border border-[#EAECEF] shadow-[0_6px_18px_rgba(15,23,42,0.1)] flex items-center gap-2.5 text-xs">
                  <span className="w-2 h-2 rounded-full bg-[#16A36A] animate-pulse" />
                  <span className="font-bold text-[#38479F]">
                    #{selectedOrder.id}
                  </span>
                  <span className="text-[#CBD5E1]">•</span>
                  <span className="font-semibold text-[#15192C]">
                    {selectedOrder.partnerName}
                  </span>
                  <span className="text-[#CBD5E1]">•</span>
                  <span className="font-semibold text-[#F16E1C]">
                    ETA {selectedOrder.eta}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Dispatch Panel */}
          <div className="xl:col-span-5 space-y-4">
            {/* Selected Route Detail Card */}
            {selectedOrder && (
              <div className="bg-white border border-[#EAECEF] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                <div className="px-5 py-3.5 bg-[#FAFBFD] border-b border-[#EAECEF] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Selected Route
                    </span>
                    <h3 className="text-base font-extrabold text-[#38479F] leading-tight">
                      #{selectedOrder.id}
                    </h3>
                  </div>
                  <StatusBadge status={selectedOrder.status} showDot />
                </div>

                <div className="p-5 space-y-4">
                  {/* Partner & Customer Cards */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#38479F]/10 text-[#38479F] flex items-center justify-center shrink-0">
                        <Bike className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#64748B]">
                          Delivery Partner
                        </p>
                        <p className="font-semibold text-[#15192C] truncate">
                          {selectedOrder.partnerName}
                        </p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#F16E1C]/10 text-[#F16E1C] flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#64748B]">
                          Customer
                        </p>
                        <p className="font-semibold text-[#15192C] truncate">
                          {selectedOrder.customerName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Route Vertical Timeline */}
                  <div className="relative pl-5 space-y-3.5 text-xs before:content-[''] before:absolute before:left-[6px] before:top-2 before:bottom-2 before:w-px before:bg-[#EAECEF]">
                    <div className="relative">
                      <span className="w-3 h-3 rounded-full bg-[#F16E1C] ring-4 ring-[#F16E1C]/15 absolute -left-5 top-1" />
                      <p className="font-semibold text-[#15192C] flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-[#F16E1C]" />
                        Pickup • {selectedOrder.sellerName}
                      </p>
                      <p className="text-[#64748B] mt-0.5 leading-snug">
                        {selectedOrder.pickupAddress}
                      </p>
                    </div>
                    <div className="relative">
                      <span className="w-3 h-3 rounded-full bg-[#16A36A] ring-4 ring-[#16A36A]/15 absolute -left-5 top-1" />
                      <p className="font-semibold text-[#15192C] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#16A36A]" />
                        Drop • {selectedOrder.customerName}
                      </p>
                      <p className="text-[#64748B] mt-0.5 leading-snug">
                        {selectedOrder.deliveryAddress}
                      </p>
                    </div>
                  </div>

                  {/* ETA Footer */}
                  <div className="pt-3 border-t border-[#F1F3F7] flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#38479F]/8 text-[#38479F] font-semibold">
                      <Clock className="w-3.5 h-3.5" />
                      ETA: {selectedOrder.eta}
                    </span>
                    <span className="text-[#64748B] text-[11px]">
                      Last ping {selectedOrder.lastLocationUpdate}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Active Dispatch Queue Card */}
            <div className="bg-white border border-[#EAECEF] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <div className="px-5 py-3.5 border-b border-[#EAECEF] bg-[#FAFBFD] flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#15192C]">
                  Active Dispatch Queue
                </h4>
                <span className="px-2 py-0.5 rounded-full bg-[#38479F]/10 text-[#38479F] text-[11px] font-bold tabular-nums">
                  {filteredOrders.length}
                </span>
              </div>
              <div className="divide-y divide-[#F1F3F7] max-h-[290px] overflow-y-auto">
                {filteredOrders.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#64748B]">
                    No active deliveries match this filter.
                  </div>
                ) : (
                  filteredOrders.map((order) => {
                    const active = selectedOrder?.id === order.id;
                    return (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${active
                          ? 'bg-[#F4F6FF] border-l-[3px] border-l-[#38479F]'
                          : 'bg-white hover:bg-[#F8F9FB]'
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#38479F]">
                            #{order.id}
                          </span>
                          <StatusBadge status={order.status} />
                        </div>
                        <p className="text-xs font-semibold text-[#15192C] mt-1 truncate">
                          {order.partnerName} → {order.customerName}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-1 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[#F16E1C] shrink-0" />
                            ETA {order.eta}
                          </span>
                          <span className="shrink-0">
                            {order.lastLocationUpdate}
                          </span>
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
