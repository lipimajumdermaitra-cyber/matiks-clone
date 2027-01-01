import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { playSfx, haptic } from '../lib/audio';

interface OnboardingProps {
  initialUsername: string;
  onComplete: (username: string) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ initialUsername, onComplete }) => {
  const [step, setStep] = useState<'welcome' | 'username'>('welcome');
  const [username, setUsername] = useState(initialUsername || 'blazzyoffical');
  const clean = username.trim().replace(/\s+/g, '').toLowerCase();
  const valid = clean.length >= 3;

  if (step === 'welcome') {
    return (
      <div style={{
        position: 'absolute', inset: 0, background: '#0e0e0e',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: '38px 22px 28px',
      }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          {/* Animated Matiks Mascot Badge */}
          <div className="anim-float" style={{
            width: 112, height: 112, borderRadius: 28, background: '#171717',
            border: '2px solid #2b2b2b', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 42px rgba(169,240,41,0.16)', marginBottom: 24,
          }}>
            <span className="font-bebas" style={{ fontSize: 64, color: '#a9f029', lineHeight: 1 }}>M</span>
          </div>
          <div className="font-bebas" style={{ fontSize: 42, color: '#fff', letterSpacing: '0.04em' }}>
            Welcome Back
          </div>
          <div style={{ fontSize: 13.5, color: '#8a8a8a', marginTop: 4, textAlign: 'center' }}>
            Fastest math duels, memory battles & daily puzzles.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            onClick={() => { playSfx('tap', 0.5); haptic(12); setStep('username'); }}
            className="btn-press"
            style={{
              width: '100%', padding: '15px 16px', borderRadius: 12,
              background: '#1c1c1c', border: '1px solid #2f2f2f', color: '#f2f2f2',
              fontSize: 14.5, fontWeight: 700, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 10, cursor: 'pointer',
            }}
          >
            <span style={{
              width: 20, height: 20, borderRadius: 99, background: '#fff', color: '#111',
              fontWeight: 900, fontSize: 13, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>G</span>
            Continue with Google
          </button>

          <div style={{ textAlign: 'center', fontSize: 11, color: '#666', letterSpacing: '0.1em' }}>OR</div>

          <button
            onClick={() => { playSfx('tap', 0.5); haptic(12); setStep('username'); }}
            className="btn-press"
            style={{
              width: '100%', padding: '15px 16px', borderRadius: 12,
              background: '#171717', border: '1px solid #2b2b2b', color: '#d8d8d8',
              fontSize: 14.5, fontWeight: 600, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 10, cursor: 'pointer',
            }}
          >
            📱 Use Mobile Number
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'absolute', inset: 0, background: '#111111',
      display: 'flex', flexDirection: 'column', padding: '18px 20px 26px',
    }} className="anim-slide-up">
      <button
        onClick={() => { playSfx('tap', 0.4); setStep('welcome'); }}
        className="btn-press"
        style={{
          width: 36, height: 36, borderRadius: 99, border: '1px solid #2c2c2c',
          background: '#1a1a1a', color: '#e0e0e0', display: 'flex', alignItems: 'center',
          justifyContent: 'center', cursor: 'pointer', marginBottom: 24,
        }}
      >
        <ArrowLeft size={18} />
      </button>

      <div className="font-bebas" style={{ fontSize: 32, color: '#fff', letterSpacing: '0.03em' }}>
        CHOOSE A USERNAME
      </div>
      <div style={{ fontSize: 13, color: '#8a8a8a', marginTop: 2, marginBottom: 26 }}>
        You can make changes later
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: '#181818', borderRadius: 12, padding: '14px 14px',
        border: valid ? '1.8px solid #a9f029' : '1.5px solid #333',
        transition: 'border-color 0.2s ease',
      }}>
        <span style={{ color: '#a9f029', fontWeight: 800, fontSize: 16 }}>@</span>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="username"
          autoFocus
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: '#fff', fontSize: 16, fontFamily: 'ChakraPetch, sans-serif', fontWeight: 600,
          }}
        />
        {valid && <CheckCircle2 size={20} color="#a9f029" fill="rgba(169,240,41,0.18)" />}
      </div>

      <div style={{
        fontSize: 12.5, marginTop: 10,
        color: valid ? '#a9f029' : '#888', fontWeight: 600,
      }}>
        {valid ? 'Username is available' : 'Enter at least 3 characters'}
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ fontSize: 11, color: '#666', textAlign: 'center', marginBottom: 14, lineHeight: 1.4 }}>
        By continuing, you agree to our Terms of Service and Privacy Policy
      </div>

      <button
        disabled={!valid}
        onClick={() => {
          playSfx('pop', 0.6);
          haptic(18);
          onComplete(clean);
        }}
        className="btn-press font-chakra"
        style={{
          width: '100%', padding: '16px 0', borderRadius: 12, border: 'none',
          background: valid ? '#a9f029' : '#2a2a2a',
          color: valid ? '#0d0d0d' : '#666',
          fontSize: 15, fontWeight: 800, letterSpacing: '0.07em',
          cursor: valid ? 'pointer' : 'not-allowed',
          boxShadow: valid ? '0 8px 24px rgba(169,240,41,0.32)' : 'none',
        }}
      >
        CONTINUE
      </button>
    </div>
  );
};
