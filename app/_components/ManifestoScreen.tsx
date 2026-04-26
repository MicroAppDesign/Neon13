"use client";
import { useState, useEffect } from 'react';
import { SYSTEM_MANIFESTO } from '../_lib/constants';

// Closing line appended after manifesto — not in _lib (immutable)
const CLOSING = '\n"Digital actions are immortal blueprints.\nWelcome to the truth."';
const FULL_TEXT = SYSTEM_MANIFESTO + CLOSING;

// ─────────────────────────────────────────
// Variable speed — feels like AI typing
// ─────────────────────────────────────────
const getDelay = (char: string): number => {
  if (char === '\n') return 120 + Math.random() * 80;
  if (char === '.' || char === '!' || char === ':') return 70 + Math.random() * 60;
  if (char === ',') return 50 + Math.random() * 40;
  if (char === ' ') return 18 + Math.random() * 18;
  return 25 + Math.random() * 40;
};

export default function ManifestoScreen({ onAcknowledge }: { onAcknowledge: () => void }) {
  const [typed, setTyped] = useState('');
  const [index, setIndex] = useState(0);
  const [cursorOn, setCursorOn] = useState(true);

  // cursor blink — independent of typing
  useEffect(() => {
    const id = setInterval(() => setCursorOn(v => !v), 500);
    return () => clearInterval(id);
  }, []);

  // typing engine
  useEffect(() => {
    if (index >= FULL_TEXT.length) return;
    const id = setTimeout(() => {
      setTyped(prev => prev + FULL_TEXT[index]);
      setIndex(i => i + 1);
    }, getDelay(FULL_TEXT[index]));
    return () => clearTimeout(id);
  }, [index]);

  const done = index >= FULL_TEXT.length;

  // cursor on last line only
  const displayText = (() => {
    const lines = typed.split('\n');
    lines[lines.length - 1] += cursorOn ? '█' : ' ';
    return lines.join('\n');
  })();

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && done) onAcknowledge();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, onAcknowledge]);

  return (
    <div className="terminal-card">
      <div className="card-header">
        <div className="dots">
          <span className="dot dot-red" />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
        </div>
        <span className="card-title">SYSTEM // MANIFESTO</span>
        <span className="card-status">LAW IV</span>
      </div>

      <div className="message-area">
        <pre className="manifesto-text">{displayText}</pre>
        {done && (
          <div className="manifesto-cta" style={{ marginTop: '20px' }}>
            [ PRESS ENTER TO INITIALIZE UPLINK ]
          </div>
        )}
      </div>

      {done && (
        <div className="input-area" style={{ justifyContent: 'center' }}>
          <button className="manifesto-btn" onClick={onAcknowledge}>
            INITIALIZE UPLINK
          </button>
        </div>
      )}
    </div>
  );
}
