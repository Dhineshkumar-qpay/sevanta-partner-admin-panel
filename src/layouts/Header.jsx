import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  MessageSquare,
  ChevronDown,
  UserCog,
  Settings,
  LogOut,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header({ title, onOpenMobileMenu }) {
  const {
    adminUser,
    logout,
    globalSearch,
    setGlobalSearch,
    notifications,
    tickets,
  } = useApp();

  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount =
    notifications.length + tickets.filter((t) => t.status === 'Open').length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="shrink-0 z-20 h-16 bg-[#F7F8FA] px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + Bold Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-white border border-[#EAECEF] text-[#64748B] hover:text-[#15192C]"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-xl sm:text-2xl font-bold text-[#15192C] font-display tracking-tight truncate">
          {title || 'Dashboard'}
        </h1>
      </div>

      {/* Right: Search, Support Icon, Bell Icon, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div className="relative hidden md:block w-56 lg:w-64">
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search orders, partners..."
            className="w-full pl-4 pr-9 py-2 text-xs bg-white border border-[#EAECEF] rounded-xl text-[#15192C] placeholder-[#94A3B8] focus:outline-none focus:border-[#38479F]/50 transition-all"
          />
          {globalSearch ? (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#15192C]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative w-9 h-9 rounded-full bg-white border border-[#EAECEF] hover:border-[#CBD5E1] text-[#525866] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#F16E1C]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#EAECEF] rounded-2xl shadow-xl overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#F1F3F7] flex items-center justify-between">
                <span className="text-xs font-bold text-[#15192C]">
                  Recent Alerts
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/notifications');
                  }}
                  className="text-xs font-semibold text-[#38479F] hover:text-[#F16E1C]"
                >
                  View all
                </button>
              </div>
              <div className="divide-y divide-[#F1F3F7] max-h-64 overflow-y-auto">
                {notifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="px-4 py-3 hover:bg-[#F7F8FA]">
                    <p className="text-xs font-semibold text-[#15192C]">
                      {n.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">
                      {n.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-white transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#38479F] text-white text-xs font-bold flex items-center justify-center">
              {adminUser.avatar}
            </div>
            <div className="hidden lg:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#15192C]">
                {adminUser.name}
              </p>
              <p className="text-[10px] text-[#64748B]">{adminUser.role}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-[#EAECEF] rounded-2xl shadow-xl py-1.5 z-40">
              <div className="px-3.5 py-2 border-b border-[#F1F3F7]">
                <p className="text-xs font-semibold text-[#15192C]">
                  {adminUser.name}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  {adminUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/profile');
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#15192C] hover:bg-[#F7F8FA] flex items-center gap-2"
              >
                <UserCog className="w-3.5 h-3.5 text-[#64748B]" />
                Admin Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#15192C] hover:bg-[#F7F8FA] flex items-center gap-2"
              >
                <Settings className="w-3.5 h-3.5 text-[#64748B]" />
                Account Settings
              </button>
              <div className="my-1 border-t border-[#F1F3F7]" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#DC4C4C] hover:bg-[#DC4C4C]/5 flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
