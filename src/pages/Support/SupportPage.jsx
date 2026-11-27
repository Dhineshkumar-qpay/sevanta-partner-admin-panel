import React, { useState, useMemo } from 'react';
import { Send, CheckCircle2, RotateCcw, Eye } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import SearchBar from '../../components/SearchBar';
import FilterDropdown from '../../components/FilterDropdown';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import DetailDrawer from '../../components/DetailDrawer';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../utils/formatters';

export default function SupportPage() {
  const { tickets, updateTicket } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');

  const selectedTicket = tickets.find((t) => t.id === selectedId) || null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      const matchesSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.userName.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, search, statusFilter]);

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    const newMsg = {
      sender: 'Aravind Menon',
      role: 'Admin',
      time: 'Just now',
      text: replyText.trim(),
    };
    updateTicket(
      selectedTicket.id,
      {
        messages: [...selectedTicket.messages, newMsg],
        status:
          selectedTicket.status === 'Open'
            ? 'In Progress'
            : selectedTicket.status,
      },
      'Reply sent to user'
    );
    setReplyText('');
  };

  const columns = [
    {
      key: 'id',
      label: 'Ticket ID',
      sortable: true,
      render: (r) => <span className="font-semibold text-[#15192C]">{r.id}</span>,
    },
    { key: 'userType', label: 'User Type' },
    { key: 'userName', label: 'User Name', sortable: true },
    { key: 'category', label: 'Category' },
    {
      key: 'subject',
      label: 'Subject',
      render: (r) => (
        <span className="block max-w-[220px] truncate font-medium">
          {r.subject}
        </span>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (r) => <StatusBadge status={r.priority} />,
    },
    { key: 'assignedAdmin', label: 'Assigned Admin' },
    {
      key: 'createdDate',
      label: 'Created',
      render: (r) => (
        <span className="text-xs text-[#777D91]">{formatDate(r.createdDate)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} showDot />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(r.id);
            setNoteText(r.internalNote || '');
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#38479F] hover:bg-[#38479F]/8"
        >
          <Eye className="w-3.5 h-3.5" />
          Open
        </button>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Support & Complaints"
      breadcrumbs={[{ label: 'System' }, { label: 'Support & Complaints' }]}
    >
      <div className="space-y-4">
        <div className="bg-white border border-[#E5E8F0] rounded-2xl p-4 shadow-[0_2px_6px_rgba(15,23,42,0.03),0_12px_28px_-8px_rgba(15,23,42,0.05)] flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search Ticket ID, user name, or subject..."
            className="w-full sm:w-72"
          />
          <FilterDropdown
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={['All', 'Open', 'In Progress', 'Resolved']}
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          pageSize={8}
          onRowClick={(r) => {
            setSelectedId(r.id);
            setNoteText(r.internalNote || '');
          }}
        />
      </div>

      <DetailDrawer
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedId(null)}
        title={selectedTicket ? `${selectedTicket.id} — ${selectedTicket.subject}` : ''}
        subtitle={
          selectedTicket
            ? `${selectedTicket.userType}: ${selectedTicket.userName} • ${selectedTicket.category}`
            : ''
        }
        footer={
          selectedTicket && (
            <>
              {selectedTicket.status !== 'Resolved' ? (
                <button
                  type="button"
                  onClick={() =>
                    updateTicket(
                      selectedTicket.id,
                      { status: 'Resolved' },
                      `Ticket ${selectedTicket.id} resolved`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-lg"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolve Ticket
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    updateTicket(
                      selectedTicket.id,
                      { status: 'Open' },
                      `Ticket ${selectedTicket.id} reopened`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#38479F] text-white rounded-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reopen Ticket
                </button>
              )}
            </>
          )
        }
      >
        {selectedTicket && (
          <div className="space-y-5 text-xs">
            {/* Priority & Assignment */}
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F7F8FC] border border-[#E8EAF1]">
              <div>
                <label className="block text-[#777D91] mb-1">Priority</label>
                <select
                  value={selectedTicket.priority}
                  onChange={(e) =>
                    updateTicket(
                      selectedTicket.id,
                      { priority: e.target.value },
                      'Priority updated'
                    )
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E8EAF1] bg-white font-semibold"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-[#777D91] mb-1">Assigned Admin</label>
                <select
                  value={selectedTicket.assignedAdmin}
                  onChange={(e) =>
                    updateTicket(
                      selectedTicket.id,
                      { assignedAdmin: e.target.value },
                      'Ticket reassigned'
                    )
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E8EAF1] bg-white font-semibold"
                >
                  <option value="Aravind Menon (Ops)">Aravind Menon (Ops)</option>
                  <option value="Priya Nair (Finance)">Priya Nair (Finance)</option>
                  <option value="Kiran Rao (Support)">Kiran Rao (Support)</option>
                </select>
              </div>
            </div>

            {/* Conversation History */}
            <div>
              <h4 className="font-bold uppercase tracking-wider text-[#777D91] mb-2">
                Conversation History
              </h4>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {selectedTicket.messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border ${
                      m.role === 'Admin'
                        ? 'bg-[#38479F]/6 border-[#38479F]/20 ml-6'
                        : 'bg-white border-[#E8EAF1] mr-6'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[#20243A]">
                        {m.sender} ({m.role})
                      </span>
                      <span className="text-[10px] text-[#777D91]">{m.time}</span>
                    </div>
                    <p className="text-[#20243A] leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendReply} className="mt-3 flex gap-2">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply to the user..."
                  className="flex-1 px-3 py-2 text-xs border border-[#E8EAF1] rounded-lg focus:outline-none focus:border-[#38479F]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-[#38479F] text-white rounded-lg font-semibold inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  Reply
                </button>
              </form>
            </div>

            {/* Internal Notes */}
            <div className="p-3.5 rounded-xl border border-[#E8EAF1] space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-[#777D91]">
                Internal Ops Note
              </h4>
              <textarea
                rows={2}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E8EAF1] rounded-lg"
              />
              <button
                type="button"
                onClick={() =>
                  updateTicket(
                    selectedTicket.id,
                    { internalNote: noteText },
                    'Internal note saved'
                  )
                }
                className="px-3 py-1.5 text-xs font-semibold border border-[#E8EAF1] rounded-lg hover:bg-[#F7F8FC]"
              >
                Save Note
              </button>
            </div>
          </div>
        )}
      </DetailDrawer>
    </AdminLayout>
  );
}
