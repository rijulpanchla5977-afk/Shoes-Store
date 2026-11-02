import React from 'react';
import { BarChart3, TrendingUp, DollarSign, PieChart, Users, Sparkles } from 'lucide-react';

const AdminAnalytics = () => {
  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      <div className="glass-panel p-8 rounded-3xl border border-white/10">
        <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-accent/20 text-brand-glow border border-brand-accent/30">
          PERFORMANCE INSIGHTS
        </span>
        <h1 className="font-display font-black text-3xl text-white mt-2">STORE ANALYTICS</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-panel p-8 rounded-3xl border border-white/10 space-y-6">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <PieChart className="w-5 h-5 text-brand-glow" /> Category Revenue Breakdown
          </h3>
          <div className="space-y-4">
            {[
              { category: 'Men Shoes', pct: '45%', val: '$3,820' },
              { category: 'Women Shoes', pct: '35%', val: '$2,970' },
              { category: 'Children Shoes', pct: '20%', val: '$1,700' },
            ].map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-white">{item.category}</span>
                  <span className="text-brand-glow">{item.val} ({item.pct})</span>
                </div>
                <div className="w-full h-3 rounded-full bg-dark-900 overflow-hidden border border-white/10">
                  <div style={{ width: item.pct }} className="h-full gradient-btn" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-white/10 space-y-6">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-accent" /> Conversion & Customer Growth
          </h3>
          <div className="space-y-4 text-xs text-slate-300">
            <div className="p-4 rounded-2xl glass-card border border-white/5 flex justify-between">
              <span>Average Order Value (AOV):</span>
              <strong className="text-white">$245.50</strong>
            </div>
            <div className="p-4 rounded-2xl glass-card border border-white/5 flex justify-between">
              <span>Checkout Conversion Rate:</span>
              <strong className="text-emerald-400">4.8%</strong>
            </div>
            <div className="p-4 rounded-2xl glass-card border border-white/5 flex justify-between">
              <span>Customer Repeat Rate:</span>
              <strong className="text-brand-glow">38%</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
