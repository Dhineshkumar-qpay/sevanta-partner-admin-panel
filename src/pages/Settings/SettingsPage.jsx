import React, { useState, useEffect } from 'react';
import {
  Settings,
  UserCog,
  Shield,
  Bell,
  Truck,
  Percent,
  CreditCard,
  Lock,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import { useApp } from '../../context/AppContext';

const SECTIONS = [
  { id: 'general', label: 'General Settings', icon: Settings },
  { id: 'profile', label: 'Admin Profile', icon: UserCog },
  { id: 'roles', label: 'Roles & Permissions', icon: Shield },
  { id: 'notifications', label: 'Notification Settings', icon: Bell },
  { id: 'delivery', label: 'Delivery Configuration', icon: Truck },
  { id: 'commission', label: 'Commission Configuration', icon: Percent },
  { id: 'payment', label: 'Payment Configuration', icon: CreditCard },
  { id: 'security', label: 'Security Settings', icon: Lock },
];

const ROLES = [
  {
    name: 'Super Admin',
    users: 2,
    permissions: 'Full access to all modules, payouts, settings & role management',
  },
  {
    name: 'Operations Manager',
    users: 5,
    permissions: 'Orders, Live Tracking, Delivery Partners, Sellers & Service Areas',
  },
  {
    name: 'Finance Manager',
    users: 3,
    permissions: 'Earnings, Payout Approvals, Transactions & Financial Reports',
  },
  {
    name: 'Support Executive',
    users: 8,
    permissions: 'Support Tickets, Order Lookups & Customer Communication',
  },
];

export default function SettingsPage({ defaultTab = 'general' }) {
  const { settings, setSettings, adminUser, setAdminUser } = useApp();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [localSettings, setLocalSettings] = useState(settings);
  const [localProfile, setLocalProfile] = useState(adminUser);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSettings(localSettings);
    toast.success('Configuration saved successfully');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setAdminUser(localProfile);
    toast.success('Admin profile updated');
  };

  return (
    <AdminLayout
      title={activeTab === 'profile' ? 'Admin Profile' : 'Platform Settings'}
      breadcrumbs={[
        { label: 'System' },
        { label: activeTab === 'profile' ? 'Admin Profile' : 'Settings' },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-3 bg-white border border-[#E8EAF1] rounded-xl p-2 h-fit">
          <ul className="space-y-0.5">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const active = activeTab === sec.id;
              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(sec.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#38479F]/8 text-[#38479F]'
                        : 'text-[#777D91] hover:bg-[#F7F8FC] hover:text-[#20243A]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {sec.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-9 bg-white border border-[#E8EAF1] rounded-xl p-6">
          {activeTab === 'general' && (
            <form onSubmit={handleSaveSettings} className="space-y-4 max-w-xl">
              <h2 className="text-base font-bold font-display text-[#20243A]">
                General Platform Settings
              </h2>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Platform Name
                </label>
                <input
                  value={localSettings.platformName}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, platformName: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Support Email
                  </label>
                  <input
                    value={localSettings.supportEmail}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, supportEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Support Phone
                  </label>
                  <input
                    value={localSettings.supportPhone}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, supportPhone: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg hover:bg-[#2E3B87]"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </form>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
              <div className="flex items-center gap-4 pb-4 border-b border-[#F1F2F7]">
                <div className="w-14 h-14 rounded-xl bg-[#38479F] text-white text-lg font-bold flex items-center justify-center">
                  {localProfile.avatar}
                </div>
                <div>
                  <h2 className="text-base font-bold font-display">
                    {localProfile.name}
                  </h2>
                  <p className="text-xs text-[#777D91]">
                    {localProfile.role} • {localProfile.city}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input
                    value={localProfile.name}
                    onChange={(e) =>
                      setLocalProfile({ ...localProfile, name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email</label>
                  <input
                    value={localProfile.email}
                    onChange={(e) =>
                      setLocalProfile({ ...localProfile, email: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone</label>
                  <input
                    value={localProfile.phone}
                    onChange={(e) =>
                      setLocalProfile({ ...localProfile, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Role</label>
                  <input
                    disabled
                    value={localProfile.role}
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg bg-[#F7F8FC] text-[#777D91]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg hover:bg-[#2E3B87]"
              >
                <Save className="w-3.5 h-3.5" />
                Update Profile
              </button>
            </form>
          )}

          {activeTab === 'roles' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold font-display text-[#20243A]">
                Role-Based Access Control (RBAC)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ROLES.map((role) => (
                  <div
                    key={role.name}
                    className="p-4 rounded-xl border border-[#E8EAF1] bg-[#F7F8FC]/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#20243A]">
                        {role.name}
                      </h3>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#38479F]/10 text-[#38479F]">
                        {role.users} Admins
                      </span>
                    </div>
                    <p className="text-xs text-[#777D91] leading-relaxed">
                      {role.permissions}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'delivery' && (
            <form onSubmit={handleSaveSettings} className="space-y-4 max-w-xl">
              <h2 className="text-base font-bold font-display">
                Delivery Configuration
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Base Delivery Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={localSettings.baseDeliveryFee}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        baseDeliveryFee: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Per Km Rate (₹)
                  </label>
                  <input
                    type="number"
                    value={localSettings.perKmRate}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        perKmRate: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Max Auto-Assignment Radius (km)
                  </label>
                  <input
                    type="number"
                    value={localSettings.maxAssignmentRadiusKm}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        maxAssignmentRadiusKm: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Free Delivery Above (₹)
                  </label>
                  <input
                    type="number"
                    value={localSettings.freeDeliveryThreshold}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        freeDeliveryThreshold: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg"
              >
                <Save className="w-3.5 h-3.5" />
                Save Delivery Rules
              </button>
            </form>
          )}

          {activeTab === 'commission' && (
            <form onSubmit={handleSaveSettings} className="space-y-4 max-w-md">
              <h2 className="text-base font-bold font-display">
                Commission & Tax Configuration
              </h2>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Platform Commission (%)
                </label>
                <input
                  type="number"
                  value={localSettings.platformCommissionPct}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      platformCommissionPct: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  GST Rate (%)
                </label>
                <input
                  type="number"
                  value={localSettings.gstPct}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      gstPct: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg"
              >
                <Save className="w-3.5 h-3.5" />
                Save Commission
              </button>
            </form>
          )}

          {activeTab === 'payment' && (
            <form onSubmit={handleSaveSettings} className="space-y-4 max-w-md">
              <h2 className="text-base font-bold font-display">
                Payment & Settlement Configuration
              </h2>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Minimum Partner Payout Amount (₹)
                </label>
                <input
                  type="number"
                  value={localSettings.minPayoutAmount}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      minPayoutAmount: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={localSettings.autoPayoutEnabled}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      autoPayoutEnabled: e.target.checked,
                    })
                  }
                  className="rounded border-[#E8EAF1]"
                />
                Enable automated weekly bank settlements (IMPS/NEFT)
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg"
              >
                <Save className="w-3.5 h-3.5" />
                Save Payment Rules
              </button>
            </form>
          )}

          {(activeTab === 'notifications' || activeTab === 'security') && (
            <form onSubmit={handleSaveSettings} className="space-y-4 max-w-md">
              <h2 className="text-base font-bold font-display">
                {activeTab === 'notifications'
                  ? 'Admin Notification Preferences'
                  : 'Security & Access Controls'}
              </h2>
              {activeTab === 'notifications' ? (
                <>
                  <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localSettings.emailAlerts}
                      onChange={(e) =>
                        setLocalSettings({
                          ...localSettings,
                          emailAlerts: e.target.checked,
                        })
                      }
                    />
                    Receive high-priority escalation alerts via email
                  </label>
                  <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localSettings.smsAlerts}
                      onChange={(e) =>
                        setLocalSettings({
                          ...localSettings,
                          smsAlerts: e.target.checked,
                        })
                      }
                    />
                    Receive payout & SLA breach SMS alerts
                  </label>
                </>
              ) : (
                <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.twoFactorRequired}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        twoFactorRequired: e.target.checked,
                      })
                    }
                  />
                  Enforce Two-Factor Authentication (2FA) for all admin roles
                </label>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg"
              >
                <Save className="w-3.5 h-3.5" />
                Save Preferences
              </button>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
