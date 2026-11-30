import React, { useState, useMemo } from 'react';
import {
  Send,
  Clock,
  Bell,
  CheckCircle2,
  Users,
  Megaphone,
  Calendar,
  Tag,
  Smartphone,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import StatCard from '../../components/StatCard';
import SearchBar from '../../components/SearchBar';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { formatNumber } from '../../utils/formatters';

const CATEGORIES = [
  'Order Updates',
  'Partner Notifications',
  'Payment Notifications',
  'System Announcements',
  'Promotional Notifications',
];

const AUDIENCES = [
  'All Delivery Partners',
  'Online Partners',
  'Offline Partners',
  'Selected Partners',
  'Customers',
  'Sellers',
];

const QUICK_TEMPLATES = [
  {
    label: 'Rain Surge Bonus',
    title: 'Heavy Rain Surge Bonus Active',
    description:
      'Earn an extra ₹25 per completed delivery across Bengaluru zones until 10:00 PM today.',
    category: 'Partner Notifications',
    audience: 'Online Partners',
  },
  {
    label: 'Payout Released',
    title: 'Weekly Settlement Credited',
    description:
      'Your weekly delivery payout has been processed and credited to your registered bank account.',
    category: 'Payment Notifications',
    audience: 'All Delivery Partners',
  },
  {
    label: 'System Maintenance',
    title: 'Scheduled App Maintenance',
    description:
      'Brief system update tonight from 02:00 AM to 02:20 AM. Active orders will not be affected.',
    category: 'System Announcements',
    audience: 'All Delivery Partners',
  },
];

export default function NotificationsPage() {
  const { notifications, sendNotification } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: CATEGORIES[1],
    audience: AUDIENCES[0],
    scheduleDate: '',
  });

  const filteredNotifications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      const matchesSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        n.audience.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || n.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [notifications, search, statusFilter]);

  const sentCount = notifications.filter((n) => n.status === 'Sent').length;
  const scheduledCount = notifications.filter(
    (n) => n.status === 'Scheduled'
  ).length;
  const totalDelivered = notifications.reduce(
    (sum, n) => sum + (n.deliveredCount || 0),
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    sendNotification(form);
    setForm({
      title: '',
      description: '',
      category: CATEGORIES[1],
      audience: AUDIENCES[0],
      scheduleDate: '',
    });
  };

  return (
    <AdminLayout
      title="Notification Center"
      breadcrumbs={[{ label: 'Management' }, { label: 'Notifications' }]}
    >
      <div className="space-y-5">
        {/* Top Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-4 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Broadcasts"
            value={formatNumber(notifications.length)}
            comparison="all-time campaigns"
            icon={Bell}
            highlighted
          />
          <StatCard
            title="Dispatched Now"
            value={formatNumber(sentCount)}
            comparison="delivered successfully"
            icon={CheckCircle2}
            accentColor="success"
          />
          <StatCard
            title="Scheduled Alerts"
            value={formatNumber(scheduledCount)}
            comparison="queued for dispatch"
            icon={Clock}
            accentColor="orange"
          />
          <StatCard
            title="Total Recipients"
            value={formatNumber(totalDelivered)}
            comparison="total fleet & user reach"
            icon={Users}
            accentColor="blue"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Compose Notification Card */}
          <div className="xl:col-span-5 bg-white border border-[#EAECEF] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <div className="px-5 py-4 bg-[#FAFBFD] border-b border-[#EAECEF] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#38479F]/10 text-[#38479F] flex items-center justify-center shrink-0">
                <Megaphone className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#15192C]">
                  Create Broadcast
                </h2>
                <p className="text-xs text-[#64748B]">
                  Send push & SMS alerts to partners, sellers, or customers
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Quick Templates */}
              <div>
                <p className="text-[11px] font-semibold text-[#64748B] mb-2">
                  Quick Templates
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          title: tpl.title,
                          description: tpl.description,
                          category: tpl.category,
                          audience: tpl.audience,
                        }))
                      }
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#F8F9FB] border border-[#EAECEF] text-[#525866] hover:border-[#38479F]/40 hover:text-[#38479F] transition-colors cursor-pointer"
                    >
                      + {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                  Notification Title <span className="text-[#DC4C4C]">*</span>
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Heavy Rain Surge Bonus Active"
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl text-[#15192C] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#38479F] focus:ring-2 focus:ring-[#38479F]/10"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#15192C]">
                    Message Description{' '}
                    <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <span className="text-[10px] text-[#94A3B8] tabular-nums">
                    {form.description.length}/200
                  </span>
                </div>
                <textarea
                  required
                  maxLength={200}
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Write a clear, actionable message for recipients..."
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl text-[#15192C] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#38479F] focus:ring-2 focus:ring-[#38479F]/10 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-xs font-medium bg-[#F8F9FB] border border-[#EAECEF] rounded-xl text-[#15192C] focus:outline-none focus:bg-white focus:border-[#38479F]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Target Audience
                  </label>
                  <select
                    value={form.audience}
                    onChange={(e) =>
                      setForm({ ...form, audience: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-xs font-medium bg-[#F8F9FB] border border-[#EAECEF] rounded-xl text-[#15192C] focus:outline-none focus:bg-white focus:border-[#38479F]"
                  >
                    {AUDIENCES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                  Schedule Dispatch{' '}
                  <span className="font-normal text-[#94A3B8]">
                    (Optional — blank sends now)
                  </span>
                </label>
                <input
                  type="datetime-local"
                  value={form.scheduleDate}
                  onChange={(e) =>
                    setForm({ ...form, scheduleDate: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F9FB] border border-[#EAECEF] rounded-xl text-[#15192C] focus:outline-none focus:bg-white focus:border-[#38479F]"
                />
              </div>

              {/* Mobile Push Preview */}
              <div className="p-3.5 rounded-xl bg-[#F8F9FB] border border-[#EAECEF] space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-[#38479F]" />
                    Push Preview
                  </span>
                  <span className="text-[#38479F]">{form.audience}</span>
                </div>
                <p className="text-xs font-bold text-[#15192C]">
                  {form.title || 'Notification title will appear here'}
                </p>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {form.description ||
                    'Your broadcast message preview will update as you type.'}
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[#38479F] hover:bg-[#2E3B87] text-white text-xs font-semibold rounded-xl shadow-[0_6px_16px_-4px_rgba(56,71,159,0.38)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {form.scheduleDate ? (
                  <>
                    <Calendar className="w-4 h-4 text-[#F16E1C]" />
                    Schedule Notification
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Notification Now
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Notification History Card */}
          <div className="xl:col-span-7 bg-white border border-[#EAECEF] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <div className="px-5 py-4 bg-[#FAFBFD] border-b border-[#EAECEF] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-bold text-[#15192C]">
                  Notification History
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-[#38479F]/10 text-[#38479F] text-[11px] font-bold tabular-nums">
                  {filteredNotifications.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SearchBar
                  value={search}
                  onChange={setSearch}
                  placeholder="Search alerts..."
                  className="w-44 sm:w-52"
                />
                <div className="inline-flex rounded-xl border border-[#EAECEF] p-0.5 bg-white">
                  {['All', 'Sent', 'Scheduled'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${statusFilter === tab
                        ? 'bg-[#38479F] text-white'
                        : 'text-[#64748B] hover:text-[#15192C]'
                        }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#F1F3F7]">
              {filteredNotifications.length === 0 ? (
                <div className="p-10 text-center text-xs text-[#64748B]">
                  No notifications match your search or status filter.
                </div>
              ) : (
                filteredNotifications.map((n) => {
                  const isSent = n.status === 'Sent';
                  return (
                    <div
                      key={n.id}
                      className="p-5 hover:bg-[#FAFBFD] transition-colors flex items-start gap-3.5"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${isSent
                          ? 'bg-emerald-50 text-[#16A36A]'
                          : 'bg-amber-50 text-[#D97706]'
                          }`}
                      >
                        {isSent ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-extrabold text-[#38479F]">
                                {n.id}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F8F9FB] border border-[#EAECEF] text-[#64748B]">
                                <Tag className="w-3 h-3 text-[#94A3B8]" />
                                {n.category}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-[#15192C]">
                              {n.title}
                            </h4>
                          </div>
                          <StatusBadge status={n.status} showDot />
                        </div>

                        <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                          {n.description}
                        </p>

                        <div className="mt-3 pt-2.5 border-t border-[#F1F3F7] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
                            Audience:{' '}
                            <strong className="text-[#15192C] font-semibold">
                              {n.audience}
                            </strong>
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#94A3B8]" />
                              {n.sentAt}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-semibold tabular-nums">
                              {formatNumber(n.deliveredCount)} delivered
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
