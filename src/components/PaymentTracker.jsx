import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { getStorage, setStorage, STORAGE_KEYS, toLocalDateKey } from '../utils/storage';

const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Refund', 'Gift', 'Other'];

const PaymentTracker = () => {
  const [payments, setPayments] = useState(() => getStorage(STORAGE_KEYS.PAYMENTS, []));
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(() => toLocalDateKey());
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setStorage(STORAGE_KEYS.PAYMENTS, payments);
  }, [payments]);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setCategory(nextType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) return;

    const entry = {
      id: Date.now(),
      type,
      amount: Number(numericAmount.toFixed(2)),
      category,
      note: note.trim(),
      date: date || toLocalDateKey(),
    };

    setPayments((prev) => [entry, ...prev]);
    setAmount('');
    setNote('');
  };

  const deletePayment = (id) => {
    setPayments((prev) => prev.filter((item) => item.id !== id));
  };

  const summary = useMemo(() => {
    return payments.reduce(
      (acc, item) => {
        if (item.type === 'income') {
          acc.income += Number(item.amount) || 0;
        } else {
          acc.expense += Number(item.amount) || 0;
        }
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [payments]);

  const net = summary.income - summary.expense;

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((item) => {
      if (filterType !== 'all' && item.type !== filterType) return false;
      if (!q) return true;
      return (
        item.category.toLowerCase().includes(q) ||
        (item.note && item.note.toLowerCase().includes(q)) ||
        item.date.includes(q)
      );
    });
  }, [payments, filterType, search]);

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
        <div className="nb-card">
          <div
            className="nb-card-header px-3.5 py-1.5 flex items-center justify-between"
            style={{ background: 'var(--acc-coral)' }}
          >
            <span className="nb-card-title text-xs">Total Spent</span>
            <ArrowUpRight size={14} />
          </div>
          <div className="px-3.5 py-2.5 text-xl font-bold tabular-nums">
            ₹{summary.expense.toFixed(2)}
          </div>
        </div>

        <div className="nb-card">
          <div
            className="nb-card-header px-3.5 py-1.5 flex items-center justify-between"
            style={{ background: 'var(--acc-green)' }}
          >
            <span className="nb-card-title text-xs">Total Income</span>
            <ArrowDownLeft size={14} />
          </div>
          <div className="px-3.5 py-2.5 text-xl font-bold tabular-nums">
            ₹{summary.income.toFixed(2)}
          </div>
        </div>

        <div className="nb-card">
          <div
            className="nb-card-header px-3.5 py-1.5 flex items-center justify-between"
            style={{ background: 'var(--acc-yellow)' }}
          >
            <span className="nb-card-title text-xs">Net Balance</span>
            <span className="nb-badge">{payments.length} tx</span>
          </div>
          <div className="px-3.5 py-2.5 text-xl font-bold tabular-nums">
            {net < 0 ? '-' : ''}₹{Math.abs(net).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Main Split: Form + Transaction Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        <section className="nb-card lg:col-span-4 flex flex-col">
          <div
            className="nb-card-header px-4 py-2.5 flex items-center justify-between"
            style={{ background: 'var(--acc-purple)' }}
          >
            <h2 className="nb-card-title">Log Payment</h2>
            <span className="nb-badge uppercase">Beta</span>
          </div>

          <form onSubmit={handleAdd} className="p-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`nb-btn ${type === 'expense' ? 'primary' : ''}`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`nb-btn ${type === 'income' ? 'active' : ''}`}
              >
                Income
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                Amount (₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="nb-input tabular-nums"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="nb-input"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="nb-input tabular-nums"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                Note
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Groceries, Metro card..."
                maxLength={60}
                className="nb-input"
              />
            </div>

            <button type="submit" className="nb-btn primary mt-1 flex items-center justify-center gap-1.5">
              <Plus size={15} />
              <span>Save {type === 'expense' ? 'Expense' : 'Income'}</span>
            </button>
          </form>
        </section>

        <section className="nb-card lg:col-span-8 flex flex-col min-h-[360px] lg:min-h-0">
          <div
            className="nb-card-header px-4 py-2.5 flex items-center justify-between gap-2"
            style={{ background: 'var(--acc-orange)' }}
          >
            <h2 className="nb-card-title">Transactions</h2>
            <span className="nb-badge">{filteredPayments.length} shown</span>
          </div>

          <div className="p-4 flex flex-col gap-3 flex-1 min-h-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {['all', 'expense', 'income'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilterType(key)}
                    className={`nb-btn capitalize py-1 px-2.5 text-[11.5px] ${
                      filterType === key ? 'active' : ''
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[180px] sm:max-w-xs">
                <Search
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--muted)' }}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search note or category..."
                  className="nb-input w-full pl-8 py-1.5 text-xs"
                  aria-label="Search transactions"
                />
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 pr-1">
              {filteredPayments.length === 0 ? (
                <div
                  className="h-full min-h-[180px] flex flex-col items-center justify-center text-center p-6 rounded-xl border border-dashed"
                  style={{ borderColor: 'var(--muted)', opacity: 0.65 }}
                >
                  <p className="text-sm font-semibold">No transactions recorded</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                    Log an expense or income entry on the left to start tracking.
                  </p>
                </div>
              ) : (
                filteredPayments.map((item) => (
                  <div
                    key={item.id}
                    className="nb-row px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="nb-badge shrink-0">{item.category}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {item.note || item.category}
                        </p>
                        <p className="text-[11px] tabular-nums" style={{ color: 'var(--muted)' }}>
                          {item.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className="text-sm font-bold tabular-nums"
                        style={{
                          color: item.type === 'income' ? 'var(--ink)' : 'var(--sim-red)',
                        }}
                      >
                        {item.type === 'income' ? '+' : '-'}₹{Number(item.amount).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deletePayment(item.id)}
                        aria-label="Delete transaction"
                        className="p-1.5 rounded-md opacity-60 hover:opacity-100 transition-opacity"
                        style={{ color: 'var(--sim-red)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PaymentTracker;
