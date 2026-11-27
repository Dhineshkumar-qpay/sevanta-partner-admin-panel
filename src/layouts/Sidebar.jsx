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
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] transition-all duration-150 ${
              isActive
                ? 'bg-[#38479F] text-white font-semibold shadow-[0_6px_16px_-4px_rgba(56,71,159,0.4)]'
                : 'text-[#525866] font-medium hover:bg-[#F4F6FA] hover:text-[#15192C]'
            } ${!isMobile && collapsed ? 'justify-center px-2' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                size={17}
                strokeWidth={isActive ? 2.1 : 1.8}
                className={`shrink-0 ${
                  isActive ? 'text-white' : 'text-[#64748B]'
                }`}
              />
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
      className="flex h-full flex-col bg-white text-[#15192C] border-r border-[#EAECEF] select-none"
      style={{ fontFamily: '"Poppins", sans-serif' }}
    >
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <SevantaLogo collapsed={!isMobile && collapsed} />

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F4F6FA]"
          >
            <X size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#F4F6FA] hover:text-[#38479F] lg:flex cursor-pointer"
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
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        <ul className="space-y-1">
          {MAIN_ITEMS.map((item) => renderItem(item, isMobile))}
        </ul>

        <div className="border-t border-[#F1F3F7] pt-3">
          <ul className="space-y-1">
            {SECONDARY_ITEMS.map((item) => renderItem(item, isMobile))}
          </ul>
        </div>
      </nav>

      {/* Sign Out Footer */}
      <div className="shrink-0 border-t border-[#F1F3F7] p-3">
        <button
          type="button"
          onClick={() => handleSignOut(isMobile)}
          title={!isMobile && collapsed ? 'Sign Out' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-[#DC4C4C] hover:bg-[#DC4C4C]/8 transition-all duration-150 cursor-pointer ${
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
