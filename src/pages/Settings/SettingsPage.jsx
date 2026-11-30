import React, { useState, useEffect } from 'react';
import { Settings, UserCog, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import { useApp } from '../../context/AppContext';

const SECTIONS = [
  { id: 'general', label: 'General Settings', icon: Settings },
  { id: 'profile', label: 'Admin Profile', icon: UserCog },
];

export default function SettingsPage({ defaultTab = 'general' }) {
  const { settings, setSettings, adminUser, setAdminUser } = useApp();
  const [activeTab, setActiveTab] = useState(
    defaultTab === 'profile' ? 'profile' : 'general'
  );
  const [localSettings, setLocalSettings] = useState(settings);
  const [localProfile, setLocalProfile] = useState(adminUser);

  useEffect(() => {
    setActiveTab(defaultTab === 'profile' ? 'profile' : 'general');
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
                    setLocalSettings({
                      ...localSettings,
                      platformName: e.target.value,
                    })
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
                      setLocalSettings({
                        ...localSettings,
                        supportEmail: e.target.value,
                      })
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
                      setLocalSettings({
                        ...localSettings,
                        supportPhone: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg hover:bg-[#2E3B87] cursor-pointer"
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
                  <label className="block text-xs font-semibold mb-1">
                    Full Name
                  </label>
                  <input
                    value={localProfile.name}
                    onChange={(e) =>
                      setLocalProfile({ ...localProfile, name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Email
                  </label>
                  <input
                    value={localProfile.email}
                    onChange={(e) =>
                      setLocalProfile({
                        ...localProfile,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Phone
                  </label>
                  <input
                    value={localProfile.phone}
                    onChange={(e) =>
                      setLocalProfile({
                        ...localProfile,
                        phone: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Role
                  </label>
                  <input
                    disabled
                    value={localProfile.role}
                    className="w-full px-3 py-2 text-sm border border-[#E8EAF1] rounded-lg bg-[#F7F8FC] text-[#777D91]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg hover:bg-[#2E3B87] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Update Profile
              </button>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
