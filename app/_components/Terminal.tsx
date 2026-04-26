"use client";
import { useState, useEffect, useRef, useCallback } from 'react';
import { getGunNode, initGun } from '../_lib/gundb';
import { processIncomingMessage } from '../_lib/sharding';
import { parseCommand } from '../_lib/command-parser';
import { validateMessage } from '../_lib/security-utils';
import MessageList from './MessageList';
import TerminalInput from './TerminalInput';
import { MessageData } from '../_lib/indexeddb';

export default function Terminal() {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [nodeCount] = useState(() => Math.floor(Math.random() * 900) + 100);
  const gunRef = useRef<any>(null);

  useEffect(() => {
    gunRef.current = getGunNode('public_feed');

    gunRef.current.map().on((data: any, id: string) => {
      if (data && typeof data.m === 'string') {
        const msg: MessageData = { id, t: data.t, u: data.u, m: data.m };
        processIncomingMessage(msg).catch(err => console.error('[IDB_IO_ERROR]:', err));
        setMessages(prev => {
          if (prev.find(p => p.id === msg.id)) return prev;
          return [...prev, msg].sort((a, b) => a.t - b.t).slice(-100);
        });
      }
    });

    return () => { if (gunRef.current) gunRef.current.off(); };
  }, []);

  const handleInput = useCallback((rawInput: string) => {
    if (!rawInput.trim()) return;

    const cmdResult = parseCommand(rawInput);
    if (cmdResult.isCommand) {
      if (cmdResult.action === 'CLEAR') {
        setMessages([]);
      } else if (cmdResult.action === 'PRINT_LOCAL' && cmdResult.payload) {
        const sysMsg: MessageData = {
          id: `local_sys_${Date.now()}`,
          t: Date.now(),
          u: 'SYSTEM',
          m: cmdResult.payload,
        };
        setMessages(prev => [...prev, sysMsg].slice(-100));
      }
      return;
    }

    const validation = validateMessage(rawInput);
    if (!validation.valid) {
      const errMsg: MessageData = {
        id: `local_err_${Date.now()}`,
        t: Date.now(),
        u: 'FIREWALL',
        m: validation.error || 'System Violation',
      };
      setMessages(prev => [...prev, errMsg].slice(-100));
      return;
    }

    if (gunRef.current) {
      const payload = {
        t: Date.now(),
        u: 'HACKER_' + Math.floor(Math.random() * 9999).toString().padStart(4, '0'),
        m: validation.sanitized,
      };
      gunRef.current.set(payload);
    }
  }, []);

  return (
    <div className="terminal-card">
      {/* Card Header */}
      <div className="card-header">
        <div className="dots">
          <span className="dot dot-red" />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
        </div>
        <span className="card-title">NEON-CHAT // UPLINK</span>
        <span className="card-status">P2P</span>
      </div>

      {/* Status Bar */}
      <div className="status-bar">
        <span><span className="status-dot" />SECURED UPLINK</span>
        <span>{nodeCount} NODES ONLINE</span>
        <span>SHARD: ACTIVE</span>
      </div>

      {/* Messages */}
      <MessageList messages={messages} />

      {/* Input */}
      <TerminalInput onSend={handleInput} />
    </div>
  );
}
