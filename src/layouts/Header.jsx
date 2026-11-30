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

        <h1 className="text-sm sm:text-xl font-bold text-[#15192C] font-display tracking-tight truncate">
          {title || 'Dashboard'}
        </h1>
      </div>

      {/* Right: Search, Support Icon, Bell Icon, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">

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
