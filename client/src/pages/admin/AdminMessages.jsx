import React, { useState, useEffect } from 'react';
import { MessageSquare, Trash2, Mail, User, Clock, CheckCircle2, RefreshCw } from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.listMessages();
      const list = res.data?.data || res.data || [];
      setMessages(list);
    } catch (err) {
      toast.error('Failed to load messages from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDeleteMessage = async (id) => {
    if (window.confirm('Delete this customer inquiry permanently?')) {
      try {
        await adminAPI.deleteMessage(id);
        toast.success('Inquiry deleted from database.');
        setMessages((prev) => prev.filter((m) => m.id !== id));
      } catch (err) {
        toast.error('Failed to delete message.');
      }
    }
  };

  return (
    <div className="space-y-8 p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            CUSTOMER DESK
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
            MESSAGES & INQUIRIES
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Customer inquiries and contact submissions stored in MySQL.
          </p>
        </div>

        <button
          onClick={fetchMessages}
          className="p-3 rounded-2xl glass-card text-jod-slate hover:text-white flex items-center gap-2 text-xs font-bold self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Messages Feed */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 glass-panel rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : messages.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-white/10">
          <MessageSquare className="w-12 h-12 text-jod-slate mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">Your inbox is clear</h3>
          <p className="text-xs text-jod-slate mt-1">No pending inquiries from customers at this time.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="glass-panel rounded-2xl border border-white/10 p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:border-jod-gold/40 transition-all"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-white text-base">
                    {msg.name || msg.fullName || 'Anonymous'}
                  </span>
                  <span className="text-xs text-jod-gold font-mono flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> {msg.email}
                  </span>
                  {msg.phone && (
                    <span className="text-xs text-jod-slate font-mono">
                      &bull; {msg.phone}
                    </span>
                  )}
                  {msg.subject && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-white/5 text-jod-silver border border-white/10">
                      {msg.subject}
                    </span>
                  )}
                </div>

                <p className="text-xs text-jod-silver leading-relaxed bg-black/30 p-3.5 rounded-xl border border-white/5">
                  {msg.message}
                </p>

                <p className="text-[10px] text-jod-slate font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {msg.created_at ? new Date(msg.created_at).toLocaleString() : 'Recent'}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-start">
                <button
                  onClick={() => handleDeleteMessage(msg.id)}
                  className="p-2.5 rounded-xl text-jod-slate hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  title="Delete message"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMessages;
