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
            `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] transition-all duration-150 ${
              isActive
                ? 'bg-white text-[#38479F] font-semibold shadow-[0_8px_20px_-4px_rgba(15,23,42,0.28)]'
                : 'text-white/75 font-medium hover:bg-white/[0.09] hover:text-white'
            } ${!isMobile && collapsed ? 'justify-center px-2' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                size={17}
                strokeWidth={isActive ? 2.2 : 1.8}
                className={`shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#F16E1C]'
                    : 'text-white/65 group-hover:text-white'
                }`}
              />
              {(!collapsed || isMobile) && (
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              )}
              {(!collapsed || isMobile) &&
                item.showTicketCount &&
                openTicketsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F16E1C] text-white shadow-xs">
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
      className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#2E3B87] via-[#38479F] to-[#232D6B] text-white border-r border-white/10 select-none"
      style={{ fontFamily: '"Poppins", sans-serif' }}
    >
      {/* Subtle Ambient Brand Glow */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-[#F16E1C]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-20 w-56 h-56 rounded-full bg-[#5A6CD6]/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Brand Header */}
      <div className="relative z-10 flex h-[72px] shrink-0 items-center justify-between gap-2 px-3.5 border-b border-white/10">
        <div className="min-w-0">
          <SevantaLogo light collapsed={!isMobile && collapsed} />
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white shrink-0"
          >
            <X size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white/75 hover:bg-white/12 hover:text-white lg:flex cursor-pointer transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen size={15} />
            ) : (
              <PanelLeftClose size={15} />
            )}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
        <div>
          {(!collapsed || isMobile) && (
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/45">
              Main Menu
            </p>
          )}
          <ul className="space-y-1">
            {MAIN_ITEMS.map((item) => renderItem(item, isMobile))}
          </ul>
        </div>

        <div className="border-t border-white/10 pt-3.5">
          {(!collapsed || isMobile) && (
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/45">
              System
            </p>
          )}
          <ul className="space-y-1">
            {SECONDARY_ITEMS.map((item) => renderItem(item, isMobile))}
          </ul>
        </div>
      </nav>

      {/* Sign Out Footer */}
      <div className="relative z-10 shrink-0 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => handleSignOut(isMobile)}
          title={!isMobile && collapsed ? 'Sign Out' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold bg-white/[0.06] border border-white/10 text-white/85 hover:bg-[#DC4C4C] hover:border-[#DC4C4C] hover:text-white transition-all duration-150 cursor-pointer ${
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
        className={`hidden lg:block shrink-0 h-full transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-[228px]'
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
