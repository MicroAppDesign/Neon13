import { MAX_CHARS, RATE_LIMIT_MS } from './constants';

let lastMessageTime = 0;

// Strict XSS Sanitization (Plain text enforcement)
export const sanitizeInput = (input: string): string => {
  if (!input) return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const validateMessage = (rawText: string): { valid: boolean; sanitized: string; error?: string } => {
  const now = Date.now();
  
  // 1. Throttling / Rate Limit Check
  if (now - lastMessageTime < RATE_LIMIT_MS) {
    return { valid: false, sanitized: '', error: '[SYSTEM: Rate limit exceeded. Wait 2.0s before proceeding.]' };
  }

  // 2. Character Limit Check
  if (rawText.length > MAX_CHARS) {
    return { valid: false, sanitized: '', error: `[SYSTEM: Payload rejected. Exceeds ${MAX_CHARS} characters.]` };
  }

  // 3. Strict XSS Sanitization
  const sanitized = sanitizeInput(rawText);
  if (sanitized.trim().length === 0) {
     return { valid: false, sanitized: '', error: '[SYSTEM: Empty payload rejected.]' };
  }

  // Success, update tracker
  lastMessageTime = now;

  return { valid: true, sanitized };
};
