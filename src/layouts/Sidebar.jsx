import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Package,
  Bike,
  Users,
  Store,
  Wallet,
  Banknote,
  ArrowLeftRight,
  Map,
  Bell,
  BarChart3,
  LifeBuoy,
  Settings,
  UserCog,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X,
} from 'lucide-react';
import SevantaLogo from '../components/SevantaLogo';
import { useApp } from '../context/AppContext';

const MAIN_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/live-tracking', label: 'Live Tracking', icon: MapPin },
  { to: '/orders', label: 'Orders', icon: Package },
  { to: '/partners', label: 'Delivery Partners', icon: Bike },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/sellers', label: 'Sellers', icon: Store },
  { to: '/earnings', label: 'Earnings', icon: Wallet },
  { to: '/payouts', label: 'Payouts', icon: Banknote },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/service-areas', label: 'Service Areas', icon: Map },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

const SECONDARY_ITEMS = [
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/support', label: 'Help & Support', icon: LifeBuoy, showTicketCount: true },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/profile', label: 'Admin Profile', icon: UserCog },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { tickets, logout } = useApp();
  const navigate = useNavigate();
  const openTicketsCount = tickets.filter((t) => t.status === 'Open').length;

  const handleSignOut = (isMobile) => {
    if (isMobile) onCloseMobile();
    logout();
    navigate('/login');
  };

  const renderItem = (item, isMobile) => {
    const Icon = item.icon;
    return (
      <li key={item.to}>
        <NavLink
          to={item.to}
          onClick={() => isMobile && onCloseMobile()}
          title={!isMobile && collapsed ? item.label : undefined}
          className={({ isActive }) =>
            `group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-all duration-150 ${
              isActive
                ? 'bg-gradient-to-r from-[#38479F] to-[#2E3B87] text-white font-semibold shadow-[0_6px_16px_-4px_rgba(56,71,159,0.38)]'
                : 'text-[#475569] font-medium hover:bg-white/90 hover:text-[#15192C] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)]'
            } ${!isMobile && collapsed ? 'justify-center px-2' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'bg-white/85 border border-[#E8ECF4] text-[#64748B] group-hover:border-[#38479F]/25 group-hover:text-[#38479F]'
                }`}
              >
                <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
              </span>
              {(!collapsed || isMobile) && (
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              )}
              {(!collapsed || isMobile) &&
                item.showTicketCount &&
                openTicketsCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-[#F16E1C] text-white'
                        : 'bg-[#F16E1C]/12 text-[#F16E1C]'
                    }`}
                  >
                    {openTicketsCount}
                  </span>
                )}
            </>
          )}
        </NavLink>
      </li>
    );
  };

  const sidebarContent = (isMobile = false) => (
    <div
      className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#F4F7FF] via-[#F8FAFF] to-[#FFF7F2] text-[#15192C] border-r border-[#E5E8F0] select-none"
      style={{ fontFamily: '"Poppins", sans-serif' }}
    >
      {/* Subtle Ambient Light Brand Glows */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-[#38479F]/[0.06] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-20 w-56 h-56 rounded-full bg-[#F16E1C]/[0.07] blur-3xl"
        aria-hidden="true"
      />

      {/* Subtle Top Brand Accent Bar */}
      <div className="h-[3px] w-full shrink-0 bg-gradient-to-r from-[#38479F] via-[#5A6CD6] to-[#F16E1C]" />

      {/* Brand Header */}
      <div className="relative z-10 flex h-[68px] shrink-0 items-center justify-between gap-2 px-3.5 bg-white/55 backdrop-blur-sm border-b border-[#E8ECF4]">
        <div className="min-w-0">
          <SevantaLogo collapsed={!isMobile && collapsed} />
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 bg-white border border-[#E5E8F0] text-[#64748B] hover:text-[#15192C] shrink-0 shadow-2xs"
          >
            <X size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E5E8F0] text-[#64748B] hover:border-[#38479F]/30 hover:text-[#38479F] lg:flex cursor-pointer transition-colors shadow-2xs"
          >
            {collapsed ? (
              <PanelLeftOpen size={14} />
            ) : (
              <PanelLeftClose size={14} />
            )}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
        <div>
          {(!collapsed || isMobile) && (
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              Main Menu
            </p>
          )}
          <ul className="space-y-1">
            {MAIN_ITEMS.map((item) => renderItem(item, isMobile))}
          </ul>
        </div>

        <div className="border-t border-[#E8ECF4] pt-3.5">
          {(!collapsed || isMobile) && (
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              System
            </p>
          )}
          <ul className="space-y-1">
            {SECONDARY_ITEMS.map((item) => renderItem(item, isMobile))}
          </ul>
        </div>
      </nav>

      {/* Sign Out Footer */}
      <div className="relative z-10 shrink-0 border-t border-[#E8ECF4] p-3">
        <button
          type="button"
          onClick={() => handleSignOut(isMobile)}
          title={!isMobile && collapsed ? 'Sign Out' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold bg-white/85 border border-[#E5E8F0] text-[#DC4C4C] hover:bg-[#DC4C4C] hover:border-[#DC4C4C] hover:text-white transition-all duration-150 cursor-pointer ${
            !isMobile && collapsed ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut size={17} strokeWidth={1.9} className="shrink-0" />
          {(!collapsed || isMobile) && (
            <span className="truncate">Sign Out</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 h-full transition-all duration-300 ${collapsed ? 'w-[76px]' : 'w-[228px]'
          }`}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[248px] shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
