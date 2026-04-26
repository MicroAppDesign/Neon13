"use client";
import { useEffect, useRef } from 'react';
import { MessageData } from '../_lib/indexeddb';
import MessageRow from './MessageRow';

interface Props {
  messages: MessageData[];
}

export default function MessageList({ messages }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="message-area">
      {messages.length === 0 && (
        <div style={{
          color: 'rgba(0,255,65,0.2)',
          fontSize: '11px',
          textAlign: 'center',
          marginTop: 'auto',
          letterSpacing: '0.15em',
          paddingTop: '40px',
        }}>
          — AWAITING TRANSMISSION —
        </div>
      )}
      {messages.map(msg => (
        <MessageRow key={msg.id} msg={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
