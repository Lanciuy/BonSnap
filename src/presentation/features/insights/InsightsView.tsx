import React, { useState, useMemo } from "react";
import { Camera, History, PieChart, Home, AlertCircle, Target, TrendingDown, Sparkles, HeartPulse, Zap, ReceiptText, User, ShoppingBag, Gamepad2, Coffee, TrainFront, Crown, ChevronRight } from "lucide-react";
import { Mascot, MascotMood } from "../../shared/Mascot/Mascot";
import { ThemeState } from '../../../core/entities';
import { motion, AnimatePresence } from "motion/react";
import { exportToExcel } from "../../../utils/exportExcel";
import { useAppStore } from "../../../core/store/useAppStore";
import { useMascotAI } from "../../hooks/useMascotAI";
import { AnimatedNumber } from "../../shared/components/AnimatedNumber";
import { KokonutCard } from "../../shared/components/KokonutCard";
import { AnimatedDonutChart } from "../../shared/components/AnimatedDonutChart";
import { AnimatedBarChart } from "../../shared/components/AnimatedBarChart";
import { BottomNav } from "../../shared/components/BottomNav";
import { GlassCard } from "../../shared/components/GlassCard";


interface InsightsViewProps {
  onGoToCamera: () => void;
  onGoToDashboard: () => void;
  theme: ThemeState;
  onNavigate: (view: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export const InsightsView: React.FC<InsightsViewProps> = ({ onGoToCamera, onGoToDashboard, theme, onNavigate }) => {
  const isMecha = theme === 'mecha';
  const defaultMsg = "Sini gue bedah pengeluaran lo, semoga nggak jantungan ya! 🔍";
  const { userProfile, transactions } = useAppStore();
  const { msg, mood, handleHover, resetMascot } = useMascotAI(userProfile.financialPersona, isMecha, defaultMsg, "thinking");

  const formatIDR = (num: number) => `Rp ${num.toLocaleString('id-ID')}`;

  const totalBudget = userProfile.budget;
  const totalSpent = useMemo(() => transactions.reduce((acc, curr) => acc + curr.amount, 0), [transactions]);
  const remaining = totalBudget - totalSpent;
  const percentUsed = (totalSpent / totalBudget) * 100;
  
  const dailyAverage = Math.round(totalSpent / 15);
  const projectedTotal = dailyAverage * 30;
  const isOverBudgetProjected = projectedTotal > totalBudget;

  const categoryData = useMemo(() => {
    const map: Record<string, { value: number, color: string, gradient: [string, string] }> = {
      'Sweets & Food': { value: 0, color: '#f43f5e', gradient: ['#f43f5e', '#fb7185'] },
      'Shopping': { value: 0, color: '#a855f7', gradient: ['#a855f7', '#c084fc'] },
      'Transport': { value: 0, color: '#3b82f6', gradient: ['#3b82f6', '#60a5fa'] },
      'Others': { value: 0, color: '#10b981', gradient: ['#10b981', '#34d399'] },
    };

    transactions.forEach(t => {
      if (map[t.category]) {
        map[t.category].value += t.amount;
      } else {
        map['Others'].value += t.amount;
      }
    });
    return Object.entries(map).map(([name, data]) => ({ name, ...data })).filter(c => c.value > 0);
  }, [transactions]);

  // Mock weekly data for bar chart
  const weeklyData = [
    { label: 'Mon', value: 120000, gradient: ['#f43f5e', '#fb7185'] as [string, string] },
    { label: 'Tue', value: 85000, gradient: ['#f43f5e', '#fb7185'] as [string, string] },
    { label: 'Wed', value: 450000, gradient: ['#f43f5e', '#fb7185'] as [string, string] },
    { label: 'Thu', value: 150000, gradient: ['#f43f5e', '#fb7185'] as [string, string] },
    { label: 'Fri', value: 680000, gradient: ['#f43f5e', '#fb7185'] as [string, string] },
    { label: 'Sat', value: 950000, gradient: ['#a855f7', '#c084fc'] as [string, string] }, // Highlight weekend
    { label: 'Sun', value: 320000, gradient: ['#a855f7', '#c084fc'] as [string, string] }, // Highlight weekend
  ];

  const topExpenses = useMemo(() => {
    return [...transactions].sort((a, b) => b.amount - a.amount).slice(0, 3);
  }, [transactions]);

  const weeklyData = [
    { name: 'W1', spent: 850000 },
    { name: 'W2', spent: 1250000 },
    { name: 'W3', spent: 900000 },
    { name: 'W4', spent: 743000 },
  ];

  return (
    <div className="relative w-full h-full text-slate-800 bg-[#fdfbfb] overflow-hidden flex flex-col">
      <div 
        className="absolute inset-0 z-0 bg-cover bg-top opacity-30"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1509803874385-db7c23652552?q=80&w=1000&auto=format&fit=crop")' }}
      />

      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar pb-[280px]">
        {/* Header */}
        <div className="px-6 pt-12 pb-4 flex justify-between items-start">
          <div>
            <h2 className={`text-2xl font-black tracking-tight mb-1 flex items-center gap-2 ${theme === 'mecha' ? 'text-white' : 'text-slate-800'}`}>
              Analysis <Sparkles size={24} className={theme === 'mecha' ? 'text-blue-400' : 'text-pink-400'} />
            </h2>
            <p className={`text-sm font-bold tracking-wide font-mono ${theme === 'mecha' ? 'text-slate-400' : 'text-slate-500'}`}>CYCLE: OCT-2026</p>
          </div>
          <button 
            onClick={async () => {
              handleHover("Lagi export report ke Excel nih, wait a minute ya cuy! 🖨️", "thinking");
              await exportToExcel(transactions, totalBudget);
              setTimeout(() => {
                handleHover("Report done! Buka Excel-nya, rumusnya literally auto jalan! ✨", "excited");
              }, 1500);
            }}
            className={`px-3 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl border-2 transition-all active:scale-95 flex items-center gap-1.5 ${theme === 'mecha' ? 'border-blue-500 bg-slate-800 text-blue-400 hover:bg-slate-700' : 'border-pink-200 bg-pink-50 text-pink-600 hover:bg-pink-100 shadow-sm shadow-pink-100'}`}
          >
            Download Laporan
          </button>
        </div>

        <motion.div variants={containerVariants} initial="hidden" animate="show" className="flex flex-col gap-6 px-6">
          
          {/* Budget Tracker Card */}
          <motion.div variants={itemVariants} onClick={() => { handleHover("Jujurly awas boncos bestie! Rem dikit spending lo ⚠️", "alert"); }}>
            <KokonutCard className="p-6 relative border-pink-200 shadow-purple-100/50">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-200">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percentUsed}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                  className="h-full bg-gradient-to-r from-pink-400 to-purple-500" 
                />
              </div>
              
              <div className="flex justify-between items-end mb-4 mt-2">
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-black mb-1 text-purple-500">
                    Remaining Budget
                  </div>
                  <div className="text-3xl font-black text-slate-800 tracking-tight font-mono flex items-center gap-1">
                    Rp <AnimatedNumber value={remaining} />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                    Total Limit
                  </div>
                  <div className="text-sm font-black text-slate-600 font-mono flex items-center gap-1">
                    Rp <AnimatedNumber value={totalBudget} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold bg-purple-50/50 rounded-[16px] p-3 border border-purple-100 text-slate-600">
                <Target size={16} className="text-purple-500" />
                <span>
                  Jujurly lo udah kepakai {percentUsed.toFixed(1)}% dari budget! ✨
                </span>
              </div>
            </KokonutCard>
          </motion.div>

          {/* Health Score & Tips */}
          <motion.div variants={itemVariants}>
            <GlassCard
              depth="deep"
              className="p-5 text-white cursor-pointer !bg-gradient-to-r !from-emerald-400 !to-teal-400 !border-emerald-300/30 shadow-lg shadow-emerald-200/50"
              onClick={() => { handleHover("Financial score lo 85/100! Slay banget managing duit lo! 💅", "excited"); }}
            >
              <div className="absolute right-[-20px] top-[-20px] opacity-20"><HeartPulse size={120} /></div>
              <div className="relative z-10 flex items-center gap-4">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
                  className="w-16 h-16 rounded-[20px] bg-white text-emerald-500 flex flex-col items-center justify-center font-black shadow-inner border-[3px] border-emerald-100 shrink-0"
                >
                  <span className="text-2xl leading-none">85</span>
                  <span className="text-[8px] uppercase tracking-wider">Score</span>
                </motion.div>
                <div className="relative z-10">
                  <h3 className="font-black text-lg flex items-center gap-1">
                    Health Slay-Meter <Zap size={16} className="fill-yellow-400 text-yellow-400" />
                  </h3>
                  <p className="text-xs font-bold text-emerald-50 mt-1 line-clamp-2">
                    "Udah jago nabung nih! Dikit lagi limit, kurangi checkout Shopee ya bestie!"
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          <motion.div variants={itemVariants}>
             <div className="bg-white/90 backdrop-blur-2xl border border-pink-200 shadow-xl shadow-pink-100/50 rounded-[32px] p-5 cursor-pointer" onClick={() => { handleHover("Basically ini 3 transaksi yang bikin wallet lo nangis cuy! 😱", "alert"); }}>
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-sm font-black tracking-wider uppercase text-slate-800 flex items-center gap-2">
                  <Crown size={18} className="text-yellow-500 fill-yellow-500" /> Top Spends
                </h3>
              </div>
              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {topExpenses.map((expense, i) => {
                    return (
                      <motion.div 
                        key={expense.id} 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25, delay: i * 0.1 }}
                        className="flex items-center justify-between p-3 rounded-[20px] border border-slate-100 bg-white/50 hover:bg-white transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2.5 rounded-[12px] ${expense.bg}`}>
                            {expense.iconName === 'Swords' && <Sparkles size={16} className={expense.color} />}
                            {expense.iconName === 'ShoppingBag' && <ShoppingBag size={16} className={expense.color} />}
                            {expense.iconName === 'Car' && <TrainFront size={16} className={expense.color} />}
                            {expense.iconName === 'Coffee' && <Coffee size={16} className={expense.color} />}
                            {!['Swords', 'ShoppingBag', 'Car', 'Coffee'].includes(expense.iconName) && <Gamepad2 size={16} className={expense.color} />}
                          </div>
                          <div>
                            <p className="text-[13px] font-black">{expense.merchant}</p>
                            <p className="text-[10px] font-bold text-slate-400">{expense.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[13px] font-black font-mono text-rose-500 flex items-center gap-1 justify-end">
                            -Rp <AnimatedNumber value={expense.amount} />
                          </p>
                          <p className="text-[10px] font-bold text-slate-400">{expense.time}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
             </div>
          </motion.div>

          {/* Expense Breakdown Donut Chart */}
          <motion.div variants={itemVariants}>
            <KokonutCard className="p-6 border-purple-200 shadow-purple-100/50">
              <h3 className="text-sm uppercase tracking-wider font-black mb-4 text-slate-800 w-full text-left">
                Breakdown
              </h3>
              <AnimatedDonutChart
                data={categoryData}
                size={200}
                strokeWidth={22}
                formatValue={(v) => formatIDR(v)}
              />
              <div className="w-full grid grid-cols-2 gap-4 mt-6">
                {categoryData.map((cat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25, delay: i * 0.1 + 0.5 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-4 h-4 rounded-[6px] shadow-sm" style={{ backgroundColor: cat.color }} />
                    <div className="flex flex-col">
                      <span className="text-[13px] font-black text-slate-700">{cat.name}</span>
                      <span className="text-[11px] text-slate-400 font-bold font-mono">{Math.round((cat.value/totalSpent)*100)}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </KokonutCard>
          </motion.div>

          {/* Weekly Trends Bar Chart */}
          <motion.div variants={itemVariants}>
             <KokonutCard className="p-5 border-blue-200 shadow-blue-100/50">
              <h3 className="text-sm font-black tracking-wider uppercase text-slate-800 mb-6 px-1">Weekly Trends</h3>
              <AnimatedBarChart
                data={weeklyData.map(w => ({ label: w.name, value: w.spent }))}
                height={160}
                formatValue={(v) => formatIDR(v)}
                accentColor="from-blue-400 to-indigo-500"
                ghostColor="bg-blue-50"
              />
             </KokonutCard>
          </motion.div>

          {/* Advanced Calculations */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
            <div className="bg-white/90 backdrop-blur-2xl border border-slate-200 rounded-[28px] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2 text-pink-500">
                <TrendingDown size={16} strokeWidth={2.5} />
                <span className="text-[10px] uppercase tracking-wider font-black">Daily Avg</span>
              </div>
              <div className="text-xl font-black tracking-tight text-slate-800 font-mono flex items-center gap-1">Rp <AnimatedNumber value={dailyAverage} /></div>
              <div className="text-[10px] text-slate-400 mt-1 font-bold">/ day so far</div>
            </div>

            <div className={`border rounded-[28px] p-5 shadow-sm ${isOverBudgetProjected ? 'bg-red-50 border-red-200' : 'bg-white/90 backdrop-blur-2xl border-slate-200'}`}>
              <div className={`flex items-center gap-2 mb-2 ${isOverBudgetProjected ? 'text-red-500' : 'text-purple-500'}`}>
                {isOverBudgetProjected ? <AlertCircle size={16} strokeWidth={2.5} /> : <Sparkles size={16} strokeWidth={2.5} />}
                <span className="text-[10px] uppercase tracking-wider font-black">Projected</span>
              </div>
              <div className={`text-xl font-black tracking-tight font-mono flex items-center gap-1 ${isOverBudgetProjected ? 'text-red-600' : 'text-slate-800'}`}>
                Rp <AnimatedNumber value={projectedTotal} />
              </div>
              <div className={`text-[10px] mt-1 font-bold ${isOverBudgetProjected ? 'text-red-400' : 'text-slate-400'}`}>
                EOM Estimate
              </div>
            </div>
          </motion.div>

        </motion.div>
      </div>

      {/* Modern Floating Bottom Navigation */}
      <BottomNav active="insights" isMecha={false} onNavigate={onNavigate} onGoToCamera={onGoToCamera} />

      <Mascot mood={mood} message={msg} />
    </div>
  );
};