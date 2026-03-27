export interface JournalEntry {
  date: string;
  description: string;
  ref: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
}

export interface LedgerAccount {
  accountName: string;
  entries: LedgerEntry[];
}

export interface LedgerEntry {
  date: string;
  description: string;
  ref: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface TrialBalanceItem {
  accountName: string;
  debit: number;
  credit: number;
}

export interface BankReconciliation {
  systemBalance: number;
  bankBalance: number;
  adjustments: {
    description: string;
    amount: number;
    type: 'add' | 'subtract';
  }[];
}
