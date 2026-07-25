import React from 'react';
import { motion } from 'motion/react';
import { Home, ReceiptText, Camera, PieChart, User } from 'lucide-react';

interface BottomNavProps {
  active: 'home' | 'history' | 'scan' | 'insights' | 'profile';
  isMecha: boolean;
  onNavigate: (view: string) => void;
  onGoToCamera: () => void;
}

/**
 * KokonutUI-inspired floating bottom navigation with Framer Motion
 * animated active indicator pill. The scan button floats above the bar
 * with a pulsing glow ring.
 */
export const BottomNav: React.FC<BottomNavProps> = ({ active, isMecha, onNavigate, onGoToCamera }) => {
  const items = [
    { id: 'home' as const, icon: Home, label: 'Home', action: () => onNavigate('dashboard') },
    { id: 'history' as const, icon: ReceiptText, label: 'History', action: () => onNavigate('history') },
    { id: 'scan' as const, icon: Camera, label: 'Scan', action: onGoToCamera },
    { id: 'insights' as const, icon: PieChart, label: 'Insights', action: () => onNavigate('insights') },
    { id: 'profile' as const, icon: User, label: 'Profile', action: () => onNavigate('editProfile') },
  ];

  return (
    <div
      className={`absolute bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-[360px] h-[72px] backdrop-blur-2xl border rounded-[32px] px-2 flex justify-between items-center z-40 pointer-events-auto ${
        isMecha
          ? 'bg-slate-800/95 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.3)]'
          : 'bg-white/95 border-slate-100 shadow-[0_20px_40px_rgba(0,0,0,0.1)]'
      }`}
    >
      {items.map((item) => {
        if (item.id === 'scan') {
          return (
            <div key={item.id} className="w-[20%] flex justify-center relative">
              <div className="absolute -top-10">
                {/* Pulsing glow ring */}
                <motion.div
                  className={`absolute inset-0 rounded-full ${isMecha ? 'bg-teal-400/30' : 'bg-pink-400/30'}`}
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ width: 68, height: 68 }}
                />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={item.action}
                  className={`group relative flex items-center justify-center w-[68px] h-[68px] rounded-full border-4 ${
                    isMecha
                      ? 'border-slate-900 bg-gradient-to-tr from-blue-600 to-teal-400 shadow-[0_0_25px_rgba(45,212,191,0.5)]'
                      : 'border-white bg-gradient-to-tr from-pink-400 to-purple-400 shadow-[0_10px_20px_rgba(244,114,182,0.4)]'
                  }`}
                >
                  <Camera size={28} strokeWidth={2.5} className="text-white" />
                </motion.button>
              </div>
            </div>
          );
        }

        const isActive = active === item.id;
        return (
          <motion.button
            key={item.id}
            onClick={item.action}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.9 }}
            className={`flex flex-col items-center justify-center w-[20%] group relative`}
          >
            {/* Active pill indicator — KokonutUI style */}
            {isActive && (
              <motion.div
                layoutId="nav-pill"
                className={`absolute -top-1 w-8 h-1 rounded-full ${isMecha ? 'bg-blue-400' : 'bg-pink-500'}`}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <div
              className={`p-1.5 rounded-xl mb-0.5 transition-colors ${
                isActive
                  ? isMecha
                    ? 'bg-blue-500/20'
                    : 'bg-pink-100'
                  : isMecha
                  ? 'group-hover:bg-blue-500/10'
                  : 'group-hover:bg-pink-50'
              }`}
            >
              <item.icon
                size={22}
                strokeWidth={2.5}
                className={`transition-colors ${
                  isActive
                    ? isMecha
                      ? 'text-blue-400'
                      : 'text-pink-500'
                    : isMecha
                    ? 'text-slate-400 group-hover:text-blue-400'
                    : 'text-slate-400 group-hover:text-pink-500'
                }`}
              />
            </div>
            <span
              className={`text-[9px] tracking-wide transition-colors ${
                isActive
                  ? `font-black ${isMecha ? 'text-blue-400' : 'text-pink-500'}`
                  : `font-bold ${isMecha ? 'text-slate-400' : 'text-slate-400'}`
              }`}
            >
              {item.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};
