import React from 'react';
import { Volume2, VolumeX, Bell } from 'lucide-react';
import { playSfx } from '../lib/audio';

interface TopHudProps {
  piCoins: number;
  streak: number;
  dailyGoalGames: number;
  xp: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenQuests: () => void;
  onOpenStreak: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  piCoins, streak, dailyGoalGames, xp, soundEnabled, onToggleSound, onOpenQuests, onOpenStreak
}) => {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 16px 8px', gap: 10, zIndex: 10,
    }}>
      <button
        onClick={() => { playSfx('pop', 0.45); onOpenQuests(); }}
        className="btn-press"
        style={{
          display: 'flex', alignItems: 'center', gap: 6, background: 'transparent',
          border: 'none', color: '#f5f5f5', cursor: 'pointer', padding: '4px 6px',
        }}
      >
        <span style={{
          width: 22, height: 22, borderRadius: 99, background: '#a9f029',
          color: '#111', fontWeight: 900, fontSize: 13, display: 'inline-flex',
          alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 10px rgba(169,240,41,0.35)',
        }}>π</span>
        <span className="font-chakra" style={{ fontWeight: 700, fontSize: 15 }}>{piCoins}</span>
      </button>

      <button
        onClick={() => { playSfx('streak_slide', 0.5); onOpenStreak(); }}
        className="btn-press"
        style={{
          display: 'flex', alignItems: 'center', gap: 5, background: 'transparent',
          border: 'none', color: '#f5f5f5', cursor: 'pointer', padding: '4px 6px',
        }}
      >
        <span style={{ fontSize: 18, filter: 'drop-shadow(0 0 6px rgba(255,138,31,0.55))' }}>🔥</span>
        <span className="font-chakra" style={{ fontWeight: 700, fontSize: 15 }}>
          {streak}/{dailyGoalGames}
        </span>
      </button>

      <button
        onClick={() => { playSfx('pop', 0.45); onOpenQuests(); }}
        className="btn-press"
        style={{
          display: 'flex', alignItems: 'center', gap: 5, background: 'transparent',
          border: 'none', color: '#f5f5f5', cursor: 'pointer', padding: '4px 6px',
        }}
      >
        <span style={{ fontSize: 16 }}>⚡</span>
        <span className="font-chakra" style={{ fontWeight: 700, fontSize: 14, color: '#e6e6e6' }}>
          {xp} XP
        </span>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          onClick={onToggleSound}
          className="btn-press"
          title={soundEnabled ? 'Mute SFX' : 'Unmute SFX'}
          style={{
            width: 32, height: 32, borderRadius: 10, border: '1px solid #2a2a2a',
            background: '#191919', color: soundEnabled ? '#a9f029' : '#666',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button
          onClick={() => { playSfx('pop', 0.5); onOpenQuests(); }}
          className="btn-press"
          style={{
            width: 32, height: 32, borderRadius: 10, border: '1px solid #2a2a2a',
            background: '#191919', color: '#d0d0d0',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            position: 'relative',
          }}
        >
          <Bell size={15} />
          <span style={{
            position: 'absolute', top: 5, right: 6, width: 6, height: 6,
            borderRadius: 99, background: '#a9f029',
          }} />
        </button>
      </div>
    </div>
  );
};
