import { MessageData } from '../_lib/indexeddb';
import { memo } from 'react';

function MessageRow({ msg }: { msg: MessageData }) {
  const isSys = msg.u === 'SYSTEM' || msg.u === 'FIREWALL';
  const time = new Date(msg.t).toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="msg-row">
      <span className="msg-time">{time}</span>
      <span className={`msg-user${isSys ? ' sys' : ''}`}>&lt;{msg.u}&gt;</span>
      <span className={`msg-text${isSys ? ' sys' : ''}`}>{msg.m}</span>
    </div>
  );
}

export default memo(MessageRow);
