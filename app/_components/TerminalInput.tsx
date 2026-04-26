"use client";
import { useState, useRef, useEffect } from 'react';

export default function TerminalInput({ onSend }: { onSend: (val: string) => void }) {
  const [inputVal, setInputVal] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focus = () => inputRef.current?.focus();
    document.addEventListener('click', focus);
    focus();
    return () => document.removeEventListener('click', focus);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSend(inputVal);
      setInputVal('');
    }
  };

  return (
    <div className="input-area">
      <span className="input-prompt">▶</span>
      <input
        ref={inputRef}
        type="text"
        className="input-field"
        value={inputVal}
        onChange={e => setInputVal(e.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        spellCheck={false}
        autoFocus
        maxLength={1000}
        placeholder="type a message or /help..."
        style={{ '--placeholder-color': 'rgba(0,255,65,0.2)' } as React.CSSProperties}
      />
    </div>
  );
}
