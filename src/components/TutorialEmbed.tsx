import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { haptic, playSfx } from '../lib/audio';

interface TutorialEmbedProps {
  game: 'zip' | 'pipes' | 'mindsnap' | 'duel' | 'flow' | 'queens' | 'tango' | 'patches' | 'flipmatch' | 'wend';
  title: string;
  onClose: () => void;
  onComplete: () => void;
}

export const TutorialEmbed: React.FC<TutorialEmbedProps> = ({ game, title, onClose, onComplete }) => {
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`./assets/games/${game}.html`)
      .then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then((html) => {
        if (!active) return;
        // Inject lightweight ReactNativeWebView shim before closing head/body
        const shim = `<script>
          window.ReactNativeWebView = {
            postMessage: function(raw) {
              try {
                window.parent.postMessage({ __matiksTut: true, payload: raw }, '*');
              } catch (e) {}
            }
          };
        </script>`;
        const patched = html.includes('<head>')
          ? html.replace('<head>', '<head>' + shim)
          : shim + html;
        setSrcDoc(patched);
      })
      .catch(() => {
        if (active) setError(true);
      });

    const onMsg = (ev: MessageEvent) => {
      if (!ev.data || !ev.data.__matiksTut) return;
      try {
        const msg = typeof ev.data.payload === 'string' ? JSON.parse(ev.data.payload) : ev.data.payload;
        if (msg?.type === 'haptic') {
          haptic(12);
          playSfx('tap', 0.45);
        } else if (msg?.type === 'step') {
          playSfx('tap', 0.35);
        } else if (msg?.type === 'completed' || msg?.type === 'closed') {
          playSfx('correct', 0.65);
          onComplete();
        }
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener('message', onMsg);
    return () => {
      active = false;
      window.removeEventListener('message', onMsg);
    };
  }, [game, onComplete]);

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 90,
      background: '#0e0e0e', display: 'flex', flexDirection: 'column',
    }} className="anim-pop">
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px', borderBottom: '1px solid #222',
      }}>
        <div style={{ width: 32 }} />
        <div className="font-chakra" style={{ fontSize: 13, letterSpacing: '0.14em', color: '#bbb', fontWeight: 700 }}>
          {title.toUpperCase()} TUTORIAL
        </div>
        <button
          onClick={() => { playSfx('tap', 0.5); onClose(); }}
          className="btn-press"
          style={{
            width: 32, height: 32, borderRadius: 99, border: '1px solid #333',
            background: '#1c1c1c', color: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>
      </div>
      <div style={{ flex: 1, position: 'relative', background: '#0e0e0e' }}>
        {error ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#aaa' }}>
            <p>Could not load tutorial asset.</p>
            <button onClick={onComplete} className="btn-press" style={{
              marginTop: 12, padding: '12px 24px', borderRadius: 12, border: 'none',
              background: '#a9f029', color: '#0d0d0d', fontWeight: 800, cursor: 'pointer',
            }}>START PLAYING</button>
          </div>
        ) : srcDoc ? (
          <iframe
            title={title}
            srcDoc={srcDoc}
            style={{ width: '100%', height: '100%', border: 'none', background: '#0e0e0e' }}
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#888' }}>
            Loading tutorial...
          </div>
        )}
      </div>
    </div>
  );
};
