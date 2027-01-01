import React from 'react';
import { Trophy } from 'lucide-react';
import { UserState } from '../lib/store';

export const FeedScreen: React.FC<{ user: UserState }> = ({ user }) => {
  const board = [
    { name: 'meera.m', rating: 1120, emoji: '⚡', bg: '#f77f00' },
    { name: 'riyaa2...', rating: 1082, emoji: 'R', bg: '#4b4b4b' },
    { name: 'sadhik...', rating: 1046, emoji: '🦊', bg: '#e85d75' },
    { name: 'sanjee...', rating: 1007, emoji: '🤖', bg: '#1ea896' },
    { name: `${user.username} (You)`, rating: user.rating, emoji: user.avatarEmoji, bg: user.avatarBg, me: true },
    { name: 'arjun_k', rating: 985, emoji: '🐼', bg: '#736ced' },
  ].sort((a, b) => b.rating - a.rating);

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '10px 14px 20px' }} className="no-scrollbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <Trophy size={18} color="#ffd83d" />
        <div className="font-chakra" style={{ fontSize: 17, fontWeight: 700 }}>Leaderboard & Feed</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {board.map((p, idx) => (
          <div key={p.name} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            background: p.me ? 'rgba(169,240,41,0.12)' : '#171717',
            border: p.me ? '1.5px solid #a9f029' : '1px solid #282828',
            borderRadius: 14, padding: '11px 14px',
          }}>
            <span className="font-chakra" style={{
              width: 22, fontWeight: 800, fontSize: 14,
              color: idx === 0 ? '#ffd83d' : idx === 1 ? '#d8d8d8' : idx === 2 ? '#ff9d3b' : '#777',
            }}>
              #{idx + 1}
            </span>
            <div style={{
              width: 36, height: 36, borderRadius: 10, background: p.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, color: '#fff',
            }}>{p.emoji}</div>
            <div style={{ flex: 1, fontWeight: 700, fontSize: 13.5, color: p.me ? '#a9f029' : '#f2f2f2' }}>{p.name}</div>
            <div className="font-chakra" style={{ fontSize: 15, fontWeight: 700, color: '#e5e5e5' }}>{p.rating}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
