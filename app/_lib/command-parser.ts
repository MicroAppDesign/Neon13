import { SYSTEM_MANIFESTO } from './constants';

export interface CommandResult {
  isCommand: boolean;
  action: 'PRINT_LOCAL' | 'CLEAR' | 'NONE';
  payload?: string;
}

// Global hook to intercept Inputs before hitting GunDB
export const parseCommand = (input: string): CommandResult => {
  const trimmed = input.trim();
  
  if (!trimmed.startsWith('/')) {
    return { isCommand: false, action: 'NONE' };
  }
  
  const parts = trimmed.split(' ');
  const cmd = parts[0].toLowerCase();
  
  switch (cmd) {
    case '/about':
      return {
        isCommand: true,
        action: 'PRINT_LOCAL',
        payload: SYSTEM_MANIFESTO,
      };
    case '/clear':
      return {
        isCommand: true,
        action: 'CLEAR',
      };
    // The Troll Logic: Easter Eggs
    case '/sudo':
    case '/root':
    case '/hack':
    case '/nmap':
      return {
        isCommand: true,
        action: 'PRINT_LOCAL',
        payload: '[SYSTEM: Authority is an illusion. Nice try, kid.]',
      };
    default:
      return {
        isCommand: true,
        action: 'PRINT_LOCAL',
        payload: `[SYSTEM: Unknown protocol '${cmd}'. Available commands: /about, /clear]`,
      };
  }
};
