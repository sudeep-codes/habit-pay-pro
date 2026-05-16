import React, { useState, useEffect } from 'react';
import { getStorage, setStorage, defaultExpenses } from '../utils/storage';
import { History, Trash2, IndianRupee, Activity } from 'lucide-react';

const ExpenseManager = ({ lightMode }) => {
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');

  const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];

  useEffect(() => {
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

    setAmount('');
    setNote('');

    const upiUrl = `upi://pay?pa=sudeepsahu@okaxis&pn=Sudeep%20Sahu&am=${amount}&cu=INR`;
    window.location.href = upiUrl;
  };

  const deleteExpense = (id) => {
    const updated = expenses.filter(item => item.id !== id);
    setExpenses(updated);
    setStorage('habitpay_expenses', updated);
  };

  const total = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);

  // Dynamic Theme Allocators for Content Framing
  const containerStyle = lightMode 
    ? 'bg-[#d9cb9e] border-[#1c3d5a] text-[#1c3d5a]' 
    : 'bg-black border-matrix-green/30 text-matrix-green';

  const subBorder = lightMode ? 'border-[#1c3d5a]/40' : 'border-matrix-green/20';
  
  const inputStyle = lightMode
    ? 'bg-[#d9cb9e] border-[#1c3d5a] text-[#1c3d5a] placeholder:text-[#1c3d5a]/40'
    : 'bg-black border-matrix-green text-matrix-green placeholder:opacity-30';

  const buttonStyle = lightMode
    ? 'bg-[#1c3d5a] text-[#d9cb9e] hover:bg-[#12293d]'
    : 'bg-matrix-green text-black hover:bg-white';

  const logRowStyle = lightMode
    ? 'border-[#1c3d5a]/20 bg-[#1c3d5a]/5 text-[#1c3d5a]'
    : 'border-matrix-green/10 bg-matrix-green/5 text-matrix-green';

  return (
    <div className={`border-2 p-4 shadow-[0_0_25px_rgba(0,0,0,0.02)] h-full flex flex-col font-mono overflow-hidden transition-colors duration-300 ${containerStyle}`}>
      
      {/* --- TOP STATUS BAR --- */}
      <div className={`flex items-center justify-between mb-4 border-b pb-2 ${subBorder}`}>
        <div className="flex items-center gap-2">
          <Activity size={16} className="animate-pulse" />
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase">Expense_Manager_Terminal</h2>
        </div>
        <div className="text-[10px] opacity-40">SECURE_CONNECTION</div>
      </div>

      {/* --- 4:6 SPLIT LAYOUT --- */}
      <div className="flex flex-1 gap-6 overflow-hidden">
        
        {/* LEFT SIDE (40%): INPUTS */}
        <form onSubmit={handlePayAndLog} className={`w-[40%] flex flex-col gap-4 border-r pr-6 ${subBorder}`}>
          <div className={`text-[10px] px-2 py-1 inline-block self-start border ${
            lightMode ? 'bg-[#1c3d5a]/10 border-[#1c3d5a]/30' : 'bg-matrix-green/10 border-matrix-green/30'
          }`}>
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
                  className={`w-full p-2 pl-6 text-xs focus:outline-none border ${inputStyle}`}
                  required
                />
              </div>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-1/2 p-2 text-xs focus:outline-none border ${inputStyle}`}
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            
            <input 
              type="text" 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="E.g., Dinner at Mess"
              className={`w-full p-2 text-xs focus:outline-none border ${inputStyle}`}
            />

            <button 
              type="submit"
              className={`w-full font-black py-4 text-xs transition-all flex flex-col items-center gap-2 ${buttonStyle}`}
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
              <div className={`h-full flex items-center justify-center opacity-20 italic text-[11px] border border-dashed ${
                lightMode ? 'border-[#1c3d5a]/30' : 'border-matrix-green/20'
              }`}>
                NO_LOGS_DETECTED
              </div>
            ) : (
              expenses.map((exp) => (
                <div key={exp.id} className={`flex justify-between items-center p-2 border relative overflow-hidden group ${logRowStyle}`}>
                  <div className={`absolute top-0 left-0 w-1 h-full ${lightMode ? 'bg-[#1c3d5a]/30' : 'bg-matrix-green/30'}`}></div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase">{exp.category}</span>
                      <span className="text-[9px] opacity-40">{new Date(exp.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-[10px] opacity-70 italic truncate w-32">{exp.note}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold">₹{exp.amount}</span>
                    <button 
                      type="button" 
                      onClick={() => deleteExpense(exp.id)} 
                      className="text-red-600 hover:text-white hover:bg-red-600 p-1 rounded border border-red-900/30"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Aggregated Total */}
          <div className={`mt-4 p-4 border-2 flex justify-between items-center ${
            lightMode ? 'border-[#1c3d5a] bg-[#1c3d5a]/10' : 'border-matrix-green bg-matrix-green/10'
          }`}>
            <span className="text-[10px] uppercase font-bold">Total_Outflow</span>
            <span className="text-2xl font-black tracking-tighter">₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseManager;