import { JournalEntry } from './types';

export const ACCOUNTING_DATA = {
  budget: 39928084000,
  initialAdvance: 16483904000,
  replenishments: [
    { period: 'Mar–Apr 2025', amount: 11633361526.67 },
    { period: 'May–Aug 2025', amount: 11804662688 },
    { period: 'Sep–Dec 2025', amount: 14665109302, receivedIn2026: true },
  ],
  fmisRecordTotal: 38102137686,
  bankStatementTotal: 38103133516.67,
  exchangeDifference: 995830.67,
};

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    date: '2025-01-01',
    description: 'Initial Advance received from Treasury',
    ref: 'ADV-001',
    debitAccount: 'Cash at Bank (ACLEDA)',
    creditAccount: 'Fund Balance / Equity',
    amount: 16483904000,
  },
  {
    date: '2025-05-15',
    description: 'First Replenishment (Mar–Apr 2025)',
    ref: 'REP-001',
    debitAccount: 'Cash at Bank (ACLEDA)',
    creditAccount: 'Fund Balance / Equity',
    amount: 11633361526.67,
  },
  {
    date: '2025-09-20',
    description: 'Second Replenishment (May–Aug 2025)',
    ref: 'REP-002',
    debitAccount: 'Cash at Bank (ACLEDA)',
    creditAccount: 'Fund Balance / Equity',
    amount: 11804662688,
  },
  {
    date: '2025-12-31',
    description: 'Total Expenses recorded in FMIS (Cash Basis)',
    ref: 'EXP-2025',
    debitAccount: 'Operating Expenses',
    creditAccount: 'Cash at Bank (ACLEDA)',
    amount: 38102137686,
  },
  {
    date: '2025-12-31',
    description: 'Exchange rate difference (FMIS vs ACLEDA)',
    ref: 'ADJ-FX',
    debitAccount: 'Exchange Loss Expense',
    creditAccount: 'Cash at Bank (ACLEDA)',
    amount: 995830.67,
  },
];
