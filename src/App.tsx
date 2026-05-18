/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Users, 
  FileText, 
  Wallet, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  TrendingUp, 
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';
import { HealthClaim, ClaimStatus, PoolMember, PoolState } from './types';
import { getPoolState, getMembers, getClaims, submitClaim, voteOnClaim } from './services/stellarService';

const CHART_DATA = [
  { name: 'Jan', balance: 12000 },
  { name: 'Feb', balance: 18000 },
  { name: 'Mar', balance: 25000 },
  { name: 'Apr', balance: 32000 },
  { name: 'May', balance: 45000 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'claims' | 'members'>('overview');
  const [poolState, setPoolState] = useState<PoolState | null>(null);
  const [claims, setClaims] = useState<HealthClaim[]>([]);
  const [members, setMembers] = useState<PoolMember[]>([]);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const [state, memberList, claimList] = await Promise.all([
        getPoolState(),
        getMembers(),
        getClaims()
      ]);
      setPoolState(state);
      setMembers(memberList);
      setClaims(claimList);
    }
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Sidebar / Navigation */}
      <nav className="fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-slate-200 z-50 hidden lg:flex flex-col">
        <div className="p-8">
          <div className="flex items-center gap-2 mb-12">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45"></div>
            </div>
            <span className="font-bold text-xl tracking-tight uppercase">HealthLedger</span>
          </div>

          <div className="space-y-1">
            <NavItem 
              active={activeTab === 'overview'} 
              onClick={() => setActiveTab('overview')} 
              icon={<TrendingUp size={20} />} 
              label="Dashboard" 
            />
            <NavItem 
              active={activeTab === 'claims'} 
              onClick={() => setActiveTab('claims')} 
              icon={<FileText size={20} />} 
              label="Claim Submission" 
            />
            <NavItem 
              active={activeTab === 'members'} 
              onClick={() => setActiveTab('members')} 
              icon={<Users size={20} />} 
              label="Governance" 
            />
          </div>
        </div>

        <div className="mt-auto p-8 border-t border-slate-100 bg-slate-50/50">
          <div className="text-[10px] font-mono text-slate-400 mb-2 uppercase tracking-widest leading-none">Network Status</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <span className="text-xs font-semibold text-slate-600">Stellar Futurenet</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="lg:pl-64 min-h-screen">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-40 px-8 flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-lg font-semibold text-slate-900">
              {activeTab === 'overview' && "Community Health Pool"}
              {activeTab === 'claims' && "Active Claims & Voting"}
              {activeTab === 'members' && "Governance Members"}
            </h1>
            <p className="text-xs text-slate-500 font-medium tracking-tight">Managed via Soroban Smart Contract</p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right hidden md:block">
              <div className="text-[10px] text-slate-400 uppercase tracking-tighter leading-none mb-1">Contract Address</div>
              <div className="text-sm font-mono text-slate-600">GCT2...F9XA</div>
            </div>
            <button 
              onClick={() => setIsSubmitModalOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm flex items-center gap-2"
            >
              <Plus size={18} />
              Submit Claim
            </button>
          </div>
        </header>

        <div className="p-6 lg:p-10 max-w-7xl mx-auto">
          {activeTab === 'overview' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  label="Pool Balance" 
                  value={`${poolState?.balance.toLocaleString() ?? '0'} XLM`} 
                  trend="+12.5%" 
                  icon={<Wallet className="text-blue-600" />}
                />
                <StatCard 
                  label="Active Members" 
                  value={poolState?.memberCount.toString() ?? '0'} 
                  trend="+4 New" 
                  icon={<Users className="text-slate-600" />}
                />
                <StatCard 
                  label="Pending Claims" 
                  value={poolState?.activeClaims.toString() ?? '0'} 
                  trend="2 Open" 
                  icon={<FileText className="text-orange-500" />}
                />
                <StatCard 
                  label="Quorum Target" 
                  value={`${poolState?.quorumPercent ?? '0'}%`} 
                  trend="66% Default" 
                  icon={<Shield className="text-blue-600" />}
                />
              </div>

              {/* Chart & Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative overflow-hidden">
                   <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="text-md font-bold text-slate-900 uppercase tracking-tight">Pool Growth Portfolio</h2>
                      <p className="text-xs text-slate-500 font-medium">Monthly resource accumulation analysis</p>
                    </div>
                    <div className="flex gap-2">
                       <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full uppercase tracking-widest">Live Updates</span>
                    </div>
                   </div>
                   <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={CHART_DATA}>
                        <defs>
                          <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.05}/>
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 11, fontWeight: 500}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 11, fontWeight: 500}} dx={-10} />
                        <Tooltip 
                          contentStyle={{borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'}}
                        />
                        <Area type="monotone" dataKey="balance" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorBalance)" />
                      </AreaChart>
                    </ResponsiveContainer>
                   </div>
                </div>

                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                  <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 font-mono">Recent Activity</h2>
                  <div className="space-y-6">
                    <ActivityItem 
                      icon={<CheckCircle2 className="text-emerald-500" size={18} />}
                      title="Claim #3 Paid Out"
                      desc="2,500 XLM transferred"
                      time="2h ago"
                    />
                    <ActivityItem 
                      icon={<Clock className="text-orange-500" size={18} />}
                      title="New Claim Submitted"
                      desc="800 XLM by G...XYZ"
                      time="5h ago"
                    />
                    <ActivityItem 
                      icon={<Plus className="text-blue-500" size={18} />}
                      title="New Member Joined"
                      desc="G...MNO contributed 500"
                      time="1d ago"
                    />
                    <ActivityItem 
                      icon={<Shield className="text-slate-400" size={18} />}
                      title="Quorum Updated"
                      desc="Threshold set to 60%"
                      time="2d ago"
                    />
                  </div>
                  <button className="w-full mt-8 py-3 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    View Full Audit Log
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'claims' && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">Active Claims Queue</h2>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] uppercase font-bold tracking-widest border border-blue-100 italic">Quorum: 66%</span>
                  </div>
                </div>
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[11px] text-slate-400 uppercase tracking-widest border-b border-slate-50 bg-white">
                      <th className="px-6 py-4 font-semibold">Claimant / ID</th>
                      <th className="px-6 py-4 font-semibold text-center">Amount</th>
                      <th className="px-6 py-4 font-semibold">Verification (IPFS)</th>
                      <th className="px-6 py-4 font-semibold text-center">Voting Progress</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 px-6 py-4 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {claims.map((claim) => {
                      const progress = Math.min(((claim.votesYes / (claim.votesYes + claim.votesNo + 3)) * 100), 100);
                      return (
                        <tr key={claim.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold text-slate-900">{claim.claimant}</div>
                            <div className="text-[10px] font-mono text-slate-400">CLAIM_ID #00{claim.id}</div>
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-center">{claim.amount.toLocaleString()} XLM</td>
                          <td className="px-6 py-4">
                            <a href={`https://ipfs.io/ipfs/${claim.ipfsHash}`} target="_blank" className="text-blue-600 hover:text-blue-800 flex items-center gap-1.5 text-xs font-mono font-medium">
                              <FileText size={14} /> {claim.ipfsHash.slice(0, 8)}... <ExternalLink size={10} />
                            </a>
                          </td>
                          <td className="px-6 py-4 min-w-[200px]">
                            <div className="flex items-center gap-3">
                              <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={cn(
                                    "h-full rounded-full transition-all duration-1000",
                                    claim.status === ClaimStatus.PaidOut ? "bg-blue-600" : "bg-emerald-500"
                                  )}
                                  style={{ width: `${progress}%` }}
                                ></div>
                              </div>
                              <span className="text-[10px] font-bold text-slate-500">{Math.round(progress)}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={claim.status} />
                          </td>
                          <td className="px-6 py-4">
                            {claim.status === ClaimStatus.Pending ? (
                              <button className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-blue-600 tracking-tight transition-all shadow-sm">
                                Vote
                              </button>
                            ) : (
                              <button className="text-slate-400 text-[10px] px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg cursor-not-allowed uppercase font-bold tracking-widest">
                                Finalized
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'members' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {members.map((member) => (
                <div key={member.address} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Users size={80} />
                  </div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">
                      {member.address.charAt(2)}
                    </div>
                    <span className={cn(
                      "text-[9px] uppercase font-extrabold tracking-widest px-2 py-1 rounded-full border",
                      member.status === 'Active' ? "bg-emerald-50 text-emerald-700 border-emerald-100/50" : "bg-slate-50 text-slate-500 border-slate-100"
                    )}>
                      {member.status}
                    </span>
                  </div>
                  <h3 className="font-mono text-xs mb-1 truncate text-slate-900 font-bold">{member.address}</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-tight font-bold mb-4">MEMBER SINCE {member.joinedAt}</p>
                  
                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] uppercase text-slate-400 font-extrabold tracking-widest">Pool Balance</p>
                      <p className="font-bold text-slate-900 text-sm">{member.balance.toLocaleString()} XLM</p>
                    </div>
                    <button className="text-blue-600 p-2 hover:bg-blue-50 rounded-xl transition-colors">
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </main>

      {/* Modal Backdrop */}
      <AnimatePresence>
        {isSubmitModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSubmitModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-3xl shadow-2xl z-[70] p-8 border border-slate-100"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Submit New Claim</h2>
                  <p className="text-slate-500 text-xs font-medium">Community-based verification protocol</p>
                </div>
                <button onClick={() => setIsSubmitModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <XCircle size={20} className="text-slate-300" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Claim Amount (XLM)</label>
                  <input 
                    type="number" 
                    placeholder="2,400" 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-600 focus:outline-none placeholder:text-slate-300 transition-all font-bold text-lg"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">IPFS Hashing (CID)</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="qm...x9t1" 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-600 focus:outline-none placeholder:text-slate-300 font-mono text-sm transition-all"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                      <FileText size={18} />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1 font-medium">
                    <Info size={10} strokeWidth={3} /> Medical docs are privately indexed via IPFS.
                  </p>
                </div>
                
                <div className="bg-blue-600 p-6 rounded-2xl text-white shadow-lg shadow-blue-100 flex items-start gap-4">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <Shield size={20} />
                  </div>
                  <p className="text-xs font-medium leading-relaxed opacity-90">
                    By submitting, you pledge medical expenses are valid. False claims are penalized via slashing mechanisms defined in the Soroban contract.
                  </p>
                </div>

                <button 
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-sm hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] transition-all uppercase tracking-widest text-xs"
                >
                  Confirm Submission
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium",
        active 
          ? "bg-slate-100 text-blue-600 shadow-sm" 
          : "text-slate-500 hover:text-slate-900"
      )}
    >
      <span className={cn(active ? "text-blue-600" : "text-slate-400")}>{icon}</span>
      {label}
    </button>
  );
}

function StatCard({ label, value, trend, icon }: { label: string, value: string, trend: string, icon: ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-50">
          {icon}
        </div>
        <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full uppercase tracking-wider">{trend}</span>
      </div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function ActivityItem({ icon, title, desc, time }: { icon: ReactNode, title: string, desc: string, time: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 leading-tight mb-0.5">{title}</p>
        <p className="text-xs font-medium text-slate-400 truncate">{desc}</p>
      </div>
      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter pt-0.5">{time}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: ClaimStatus }) {
  const styles = {
    [ClaimStatus.Pending]: "bg-orange-50 text-orange-600 border-orange-100/50",
    [ClaimStatus.Approved]: "bg-emerald-50 text-emerald-600 border-emerald-100/50",
    [ClaimStatus.Rejected]: "bg-rose-50 text-rose-600 border-rose-100/50",
    [ClaimStatus.PaidOut]: "bg-blue-50 text-blue-600 border-blue-100/50",
  };

  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
      styles[status]
    )}>
      {status}
    </span>
  );
}
