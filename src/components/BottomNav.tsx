import React from 'react';
import { Swords, Flame, CalendarDays, MessageSquare, Menu, X } from 'lucide-react';
import { playSfx } from '../lib/audio';

export type NavTab = 'arena' | 'snac' | 'dailies' | 'feed' | 'menu';

interface BottomNavProps {
  active: NavTab;
  menuOpen: boolean;
  onSelect: (tab: NavTab) => void;
  onOpenJelo: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ active, menuOpen, onSelect, onOpenJelo }) => {
  const items: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'arena', label: 'ARENA', icon: <Swords size={18} /> },
    { id: 'snac', label: 'SNAC', icon: <Flame size={18} /> },
    { id: 'dailies', label: 'DAILIES', icon: <CalendarDays size={18} /> },
    { id: 'feed', label: 'FEED', icon: <MessageSquare size={18} /> },
    {
      id: 'menu',
      label: 'MENU',
      icon: menuOpen ? (
        <span style={{
          width: 24, height: 24, borderRadius: 99, background: '#a9f029',
          color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <X size={15} strokeWidth={3} />
        </span>
      ) : (
        <span style={{
          width: 24, height: 24, borderRadius: 99, background: '#e5e5e5',
          color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Menu size={14} strokeWidth={2.5} />
        </span>
      ),
    },
  ];

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px calc(10px + env(safe-area-inset-bottom))',
      background: '#111111', borderTop: '1px solid #222', zIndex: 40, gap: 4,
    }}>
      {items.map((item) => {
        const isActive = item.id === 'menu' ? menuOpen : !menuOpen && active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              playSfx('tap', 0.45);
              onSelect(item.id);
            }}
            className="btn-press"
            style={{
              flex: 1, background: 'transparent', border: 'none',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              color: isActive ? '#a9f029' : '#8a8a8a', cursor: 'pointer', padding: '4px 0',
            }}
          >
            {item.icon}
            <span className="font-chakra" style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.04em' }}>
              {item.label}
            </span>
          </button>
        );
      })}

      {/* Pink JELO mascot button matching video */}
      <button
        onClick={() => {
          playSfx('pop', 0.6);
          onOpenJelo();
        }}
        className="btn-press"
        style={{
          background: 'linear-gradient(135deg, #f472c8, #e050b2)',
          border: 'none', borderRadius: 12, padding: '6px 12px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
          cursor: 'pointer', color: '#111', boxShadow: '0 4px 14px rgba(244,114,200,0.35)',
          minWidth: 56,
        }}
      >
        <div style={{
          width: 22, height: 22, borderRadius: 7, background: '#111',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 3,
        }}>
          <span style={{ width: 3.5, height: 3.5, borderRadius: 99, background: '#f472c8' }} />
          <span style={{ width: 3.5, height: 3.5, borderRadius: 99, background: '#f472c8' }} />
        </div>
        <span className="font-chakra" style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.05em' }}>
          JELO
        </span>
      </button>
    </div>
  );
};
