import React, { useState, useEffect } from 'react';
import { getStorage, setStorage, defaultExpenses } from '../utils/storage';
import { History, Trash2, IndianRupee, Activity } from 'lucide-react';

const ExpenseManager = () => {
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');

  const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];

  useEffect(() => {
    // Correctly loading your expenses from storage utility
    setExpenses(getStorage('habitpay_expenses', defaultExpenses));
  }, []);

  const handlePayAndLog = (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount)) return;

    const newExpense = {
      id: Date.now(),
      amount: parseFloat(amount).toFixed(2),
      category,
      note,
      date: new Date().toISOString()
    };

    const updatedExpenses = [newExpense, ...expenses];
    setExpenses(updatedExpenses);
    setStorage('habitpay_expenses', updatedExpenses);

    // Reset form
    setAmount('');
    setNote('');

    // Trigger UPI Intent for mobile
    const upiUrl = `upi://pay?pa=sudeepsahu@okaxis&pn=Sudeep%20Sahu&am=${amount}&cu=INR`;
    window.location.href = upiUrl;
  };

  const deleteExpense = (id) => {
    const updated = expenses.filter(item => item.id !== id);
    setExpenses(updated);
    setStorage('habitpay_expenses', updated);
  };

  const total = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);

  return (
    <div className="bg-black border-2 border-matrix-green p-4 shadow-[0_0_25px_rgba(0,255,65,0.15)] h-full flex flex-col font-mono text-matrix-green overflow-hidden">
      
      {/* CLEANED STATUS BAR */}
      <div className="flex items-center justify-between mb-4 border-b border-matrix-green/40 pb-2">
        <div className="flex items-center gap-2">
          <Activity size={16} className="animate-pulse text-matrix-green" />
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase">Expense_Manager_Terminal</h2>
        </div>
        {/*<div className="text-[10px] opacity-40">SECURE_CONNECTION</div>*/}
      </div>


      {/* --- 4:6 SPLIT LAYOUT --- */}
      <div className="flex flex-1 gap-6 overflow-hidden">
        
        {/* LEFT SIDE (40%): INPUTS */}
        <form onSubmit={handlePayAndLog} className="w-[40%] flex flex-col gap-4 border-r border-matrix-green/20 pr-6">
          <div className="text-[10px] bg-matrix-green/10 px-2 py-1 inline-block self-start border border-matrix-green/30">
            SYSTEM_INPUT
          </div>

          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="relative w-1/2">
                <span className="absolute left-2 top-2 text-xs">₹</span>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black border border-matrix-green text-matrix-green p-2 pl-6 text-xs focus:outline-none"
                  required
                />
              </div>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-1/2 bg-black border border-matrix-green text-matrix-green p-2 text-xs focus:outline-none"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            
            <input 
              type="text" 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="E.g., Dinner at Mess"
              className="w-full bg-black border border-matrix-green text-matrix-green p-2 text-xs focus:outline-none placeholder:opacity-30"
            />

            <button 
              type="submit"
              className="w-full bg-matrix-green text-black font-black py-4 text-xs hover:bg-white transition-all flex flex-col items-center gap-2"
            >
              <IndianRupee size={20} />
              PAY & LOG PROTOCOL
            </button>
          </div>
        </form>

        {/* RIGHT SIDE (60%): DATA LOG */}
        <div className="w-[60%] flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between text-[10px] opacity-40 mb-3 uppercase font-bold tracking-widest">
            <div className="flex items-center gap-2">
              <History size={12} /> <span>Live_Log</span>
            </div>
            <span>Records: {expenses.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
            {expenses.length === 0 ? (
              <div className="h-full flex items-center justify-center opacity-20 italic text-[11px] border border-dashed border-matrix-green/20">
                NO_LOGS_DETECTED
              </div>
            ) : (
              expenses.map((exp) => (
                <div key={exp.id} className="flex justify-between items-center p-2 border border-matrix-green/10 bg-matrix-green/5 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-matrix-green/30"></div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase">{exp.category}</span>
                      <span className="text-[9px] opacity-40">{new Date(exp.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-[10px] opacity-70 italic truncate w-32">{exp.note}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold">₹{exp.amount}</span>
                    <button type="button" onClick={() => deleteExpense(exp.id)} className="text-red-600 hover:text-white hover:bg-red-600 p-1 rounded border border-red-900/30">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Aggregated Total */}
          <div className="mt-4 p-4 border-2 border-matrix-green bg-matrix-green/10 flex justify-between items-center">
            <span className="text-[10px] uppercase font-bold">Total_Outflow</span>
            <span className="text-2xl font-black tracking-tighter">₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseManager;