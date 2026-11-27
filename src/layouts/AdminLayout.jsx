import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useApp } from '../context/AppContext';

export function PersistentAdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pageMeta } = useApp();
  const { pathname } = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F8FA] text-[#15192C]">
      {/* Full-Height Left Sidebar */}
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Right Column: Top Header + Scrollable Outlet Body */}
      <div className="flex flex-1 flex-col h-screen overflow-hidden min-w-0">
        <Header
          title={pageMeta.title}
          breadcrumbs={pageMeta.breadcrumbs}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main ref={mainRef} className="flex-1 overflow-y-auto px-4 sm:px-6 pb-8 pt-2">
          <div className="max-w-[1600px] w-full mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ title = '', breadcrumbs = [], children }) {
  const { setPageMeta } = useApp();
  const breadcrumbKey = JSON.stringify(breadcrumbs);

  useEffect(() => {
    setPageMeta({ title, breadcrumbs });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, breadcrumbKey, setPageMeta]);

  return <>{children}</>;
}
