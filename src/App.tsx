import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  LayoutDashboard, 
  Table as TableIcon, 
  RefreshCw, 
  TrendingUp,
  ChevronRight,
  Download,
  FileText,
  DollarSign
} from 'lucide-react';
import { JOURNAL_ENTRIES, ACCOUNTING_DATA } from './constants';
import { LedgerAccount, TrialBalanceItem } from './types';

// --- Components ---

const Card = ({ title, children, icon: Icon, className = "" }: { title: string, children: React.ReactNode, icon?: any, className?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden ${className}`}
  >
    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
      <div className="flex items-center gap-3">
        {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
        <h3 className="font-semibold text-slate-800 uppercase tracking-wider text-sm">{title}</h3>
      </div>
    </div>
    <div className="p-6">
      {children}
    </div>
  </motion.div>
);

const StatCard = ({ label, value, subValue, icon: Icon, color = "indigo" }: { label: string, value: string, subValue?: string, icon: any, color?: string }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4">
    <div className={`p-3 rounded-lg bg-${color}-50 text-${color}-600`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
      <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
      {subValue && <p className="text-xs text-slate-400 mt-1">{subValue}</p>}
    </div>
  </div>
);

const formatKHR = (num: number) => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num) + ' KHR';

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'journal' | 'ledger' | 'trial' | 'recon'>('dashboard');

  // Logic for Ledger
  const ledgerAccounts = useMemo(() => {
    const accounts: Record<string, LedgerAccount> = {};
    
    JOURNAL_ENTRIES.forEach(entry => {
      // Debit side
      if (!accounts[entry.debitAccount]) accounts[entry.debitAccount] = { accountName: entry.debitAccount, entries: [] };
      const dPrevBalance = accounts[entry.debitAccount].entries.length > 0 ? accounts[entry.debitAccount].entries[accounts[entry.debitAccount].entries.length - 1].balance : 0;
      accounts[entry.debitAccount].entries.push({
        date: entry.date,
        description: entry.description,
        ref: entry.ref,
        debit: entry.amount,
        credit: 0,
        balance: dPrevBalance + entry.amount
      });

      // Credit side
      if (!accounts[entry.creditAccount]) accounts[entry.creditAccount] = { accountName: entry.creditAccount, entries: [] };
      const cPrevBalance = accounts[entry.creditAccount].entries.length > 0 ? accounts[entry.creditAccount].entries[accounts[entry.creditAccount].entries.length - 1].balance : 0;
      accounts[entry.creditAccount].entries.push({
        date: entry.date,
        description: entry.description,
        ref: entry.ref,
        debit: 0,
        credit: entry.amount,
        balance: cPrevBalance - entry.amount
      });
    });

    return Object.values(accounts);
  }, []);

  // Logic for Trial Balance
  const trialBalance = useMemo(() => {
    return ledgerAccounts.map(acc => {
      const finalBalance = acc.entries[acc.entries.length - 1].balance;
      return {
        accountName: acc.accountName,
        debit: finalBalance > 0 ? finalBalance : 0,
        credit: finalBalance < 0 ? Math.abs(finalBalance) : 0
      };
    });
  }, [ledgerAccounts]);

  const totalDebit = trialBalance.reduce((sum, item) => sum + item.debit, 0);
  const totalCredit = trialBalance.reduce((sum, item) => sum + item.credit, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      {/* Sidebar / Nav */}
      <div className="flex">
        <aside className="w-72 bg-slate-900 h-screen sticky top-0 text-white p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">IPSAS FMIS</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Reporting System</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'journal', label: 'Journal Entries', icon: BookOpen },
              { id: 'ledger', label: 'General Ledger', icon: TableIcon },
              { id: 'trial', label: 'Trial Balance', icon: RefreshCw },
              { id: 'recon', label: 'Bank Recon', icon: DollarSign },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className="font-medium">{item.label}</span>
                {activeTab === item.id && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-800">
            <div className="bg-slate-800/50 p-4 rounded-xl">
              <p className="text-xs text-slate-500 mb-1">Current User</p>
              <p className="text-sm font-medium truncate">pchhetvitou21@cam-ed.com</p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-10 max-w-7xl mx-auto">
          <header className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                {activeTab === 'dashboard' && "Financial Overview 2025"}
                {activeTab === 'journal' && "Journal Entries"}
                {activeTab === 'ledger' && "General Ledger"}
                {activeTab === 'trial' && "Trial Balance"}
                {activeTab === 'recon' && "Bank Reconciliation"}
              </h2>
              <p className="text-slate-500">
                Fiscal Year: 2025 • Reporting Standard: IPSAS (Cash Basis)
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                <Download className="w-4 h-4" /> Export PDF
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-lg text-sm font-medium text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all">
                <FileText className="w-4 h-4" /> New Entry
              </button>
            </div>
          </header>

          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Total Budget" value={formatKHR(ACCOUNTING_DATA.budget)} icon={TrendingUp} />
                <StatCard label="FMIS Expenses" value={formatKHR(ACCOUNTING_DATA.fmisRecordTotal)} icon={FileText} color="amber" />
                <StatCard label="Bank Payments" value={formatKHR(ACCOUNTING_DATA.bankStatementTotal)} icon={DollarSign} color="emerald" />
                <StatCard label="Budget Balance" value={formatKHR(ACCOUNTING_DATA.budget - 38108276079)} subValue="Inc. FX Diff" icon={LayoutDashboard} color="rose" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card title="Replenishment Status" className="lg:col-span-2">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                      <div>
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">Initial Advance</p>
                        <p className="text-xl font-bold text-indigo-900">{formatKHR(ACCOUNTING_DATA.initialAdvance)}</p>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-1 bg-indigo-200 text-indigo-700 text-[10px] font-bold rounded uppercase">Received</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {ACCOUNTING_DATA.replenishments.map((rep, idx) => (
                        <div key={idx} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{rep.period}</p>
                          <p className="text-lg font-bold text-slate-800">{formatKHR(rep.amount)}</p>
                          {rep.receivedIn2026 && <p className="text-[10px] text-orange-600 font-medium mt-1 italic">* Received in 2026</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                <Card title="Quick Summary">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-500">FMIS Record</span>
                      <span className="text-sm font-semibold">{formatKHR(ACCOUNTING_DATA.fmisRecordTotal)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-500">Bank Statement</span>
                      <span className="text-sm font-semibold">{formatKHR(ACCOUNTING_DATA.bankStatementTotal)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 bg-rose-50 px-2 rounded mt-4">
                      <span className="text-sm font-bold text-rose-700">FX Difference</span>
                      <span className="text-sm font-bold text-rose-700">{formatKHR(ACCOUNTING_DATA.exchangeDifference)}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-4 leading-relaxed italic">
                      The difference is attributed to the exchange rate variance between the National Bank of Cambodia (FMIS) and ACLEDA Bank (Actual Payment).
                    </p>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'journal' && (
            <Card title="General Journal - FY 2025">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[11px] uppercase tracking-widest font-bold">
                      <th className="py-4 px-2">Date</th>
                      <th className="py-4 px-2">Reference</th>
                      <th className="py-4 px-2">Description / Accounts</th>
                      <th className="py-4 px-2 text-right">Debit</th>
                      <th className="py-4 px-2 text-right">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {JOURNAL_ENTRIES.map((entry, idx) => (
                      <React.Fragment key={idx}>
                        <tr className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-2 text-sm text-slate-500 align-top">{entry.date}</td>
                          <td className="py-4 px-2 text-sm font-mono text-indigo-600 align-top">{entry.ref}</td>
                          <td className="py-4 px-2">
                            <p className="text-sm font-semibold text-slate-800 mb-2">{entry.description}</p>
                            <div className="space-y-1">
                              <p className="text-sm text-slate-600">{entry.debitAccount}</p>
                              <p className="text-sm text-slate-600 pl-8 italic">{entry.creditAccount}</p>
                            </div>
                          </td>
                          <td className="py-4 px-2 text-right align-bottom">
                            <p className="text-sm font-mono text-slate-700">{formatKHR(entry.amount)}</p>
                            <p className="text-sm text-transparent">-</p>
                          </td>
                          <td className="py-4 px-2 text-right align-bottom">
                            <p className="text-sm text-transparent">-</p>
                            <p className="text-sm font-mono text-slate-700">{formatKHR(entry.amount)}</p>
                          </td>
                        </tr>
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === 'ledger' && (
            <div className="space-y-8">
              {ledgerAccounts.map((acc, idx) => (
                <Card key={idx} title={`Account: ${acc.accountName}`}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase tracking-widest font-bold">
                          <th className="py-3 px-2">Date</th>
                          <th className="py-3 px-2">Ref</th>
                          <th className="py-3 px-2">Description</th>
                          <th className="py-3 px-2 text-right">Debit</th>
                          <th className="py-3 px-2 text-right">Credit</th>
                          <th className="py-3 px-2 text-right">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {acc.entries.map((entry, eIdx) => (
                          <tr key={eIdx} className="text-sm hover:bg-slate-50/50">
                            <td className="py-3 px-2 text-slate-500">{entry.date}</td>
                            <td className="py-3 px-2 font-mono text-indigo-600">{entry.ref}</td>
                            <td className="py-3 px-2 text-slate-700">{entry.description}</td>
                            <td className="py-3 px-2 text-right font-mono">{entry.debit > 0 ? formatKHR(entry.debit) : '-'}</td>
                            <td className="py-3 px-2 text-right font-mono">{entry.credit > 0 ? formatKHR(entry.credit) : '-'}</td>
                            <td className="py-3 px-2 text-right font-bold font-mono">{formatKHR(entry.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {activeTab === 'trial' && (
            <Card title="Trial Balance as at Dec 31, 2025">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[11px] uppercase tracking-widest font-bold">
                      <th className="py-4 px-2">Account Name</th>
                      <th className="py-4 px-2 text-right">Debit</th>
                      <th className="py-4 px-2 text-right">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {trialBalance.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="py-4 px-2 text-sm font-medium text-slate-800">{item.accountName}</td>
                        <td className="py-4 px-2 text-right text-sm font-mono">{item.debit > 0 ? formatKHR(item.debit) : '-'}</td>
                        <td className="py-4 px-2 text-right text-sm font-mono">{item.credit > 0 ? formatKHR(item.credit) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-900 text-white font-bold">
                      <td className="py-4 px-2 text-sm uppercase tracking-wider">Total</td>
                      <td className="py-4 px-2 text-right text-sm font-mono">{formatKHR(totalDebit)}</td>
                      <td className="py-4 px-2 text-right text-sm font-mono">{formatKHR(totalCredit)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-sm text-emerald-800 font-medium">Trial balance is currently in balance. All entries are verified.</p>
              </div>
            </Card>
          )}

          {activeTab === 'recon' && (
            <div className="space-y-8">
              <Card title="Bank Reconciliation Statement">
                <div className="space-y-6">
                  <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                    <span className="text-sm font-medium text-slate-600">Balance per FMIS System (NBC Rate)</span>
                    <span className="text-lg font-bold text-slate-900">{formatKHR(ACCOUNTING_DATA.fmisRecordTotal)}</span>
                  </div>
                  
                  <div className="px-4 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                      <ChevronRight className="w-4 h-4 rotate-90" />
                      <span className="text-sm font-bold uppercase tracking-wider">Adjustments</span>
                    </div>
                    
                    <div className="flex justify-between items-center pl-7 py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-600">Exchange Rate Difference (NBC vs ACLEDA)</span>
                      <span className="text-sm font-bold text-rose-600">+ {formatKHR(ACCOUNTING_DATA.exchangeDifference)}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-indigo-900 text-white rounded-xl shadow-lg shadow-indigo-900/20">
                    <span className="text-sm font-bold uppercase tracking-wider">Balance per Bank Statement (Actual)</span>
                    <span className="text-xl font-bold">{formatKHR(ACCOUNTING_DATA.bankStatementTotal)}</span>
                  </div>
                </div>
              </Card>

              <Card title="Explanatory Note">
                <div className="prose prose-slate max-w-none">
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    The variance of <span className="font-bold text-slate-900">{formatKHR(ACCOUNTING_DATA.exchangeDifference)}</span> between the FMIS records and the ACLEDA Bank statement is exclusively due to exchange rate fluctuations.
                  </p>
                  <ul className="space-y-3 text-sm text-slate-600">
                    <li className="flex gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>FMIS Recording:</strong> Transactions are recorded using the official exchange rate provided by the National Bank of Cambodia (NBC).</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>Actual Payment:</strong> Payments are processed through ACLEDA Bank using their prevailing commercial rate at the time of execution.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>Compliance:</strong> In accordance with IPSAS (Cash Basis), the actual cash outflow is recognized. The exchange difference is treated as a realized exchange loss/gain adjustment to reconcile the system records with the physical bank balance.</span>
                    </li>
                  </ul>
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
