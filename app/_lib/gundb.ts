// CRITICAL: Gun must only run in the browser (IndexedDB + WebRTC are browser APIs)
// Lazy-initialize on first call to prevent Next.js SSR from touching Gun's filesystem adapter

// ── Volunteer peer pool — update periodically from:
//    https://github.com/amark/gun/wiki/volunteer.dht
//    Last verified: Dec 2025
const PEER_POOL = [
  'https://gun.defucc.me/gun',
  'https://gun.o8.is/gun',
  'https://shogun-relay.scobrudot.dev/gun',
  'https://relay.peer.ooo/gun',
];

// ── Health check a single peer by hitting its /gun endpoint
//    Gun relays respond to GET with a small JSON payload if alive
const checkPeer = (url: string, timeoutMs = 3000): Promise<boolean> => {
  return new Promise(resolve => {
    const controller = new AbortController();
    const timer = setTimeout(() => { controller.abort(); resolve(false); }, timeoutMs);

    fetch(url, { method: 'GET', signal: controller.signal, mode: 'no-cors' })
      .then(() => { clearTimeout(timer); resolve(true); })
      .catch(() => { clearTimeout(timer); resolve(false); });
  });
};

// ── Scan all peers in parallel, return only the ones that respond
const scanPeers = async (): Promise<string[]> => {
  console.log('[GUN] Scanning peers...');
  const results = await Promise.all(
    PEER_POOL.map(async peer => {
      const alive = await checkPeer(peer);
      console.log(`[GUN] ${alive ? '✓' : '✗'} ${peer}`);
      return alive ? peer : null;
    })
  );
  const alive = results.filter(Boolean) as string[];
  // Fallback: if ALL peers fail (e.g. offline), use full pool anyway
  // Gun will keep retrying internally
  return alive.length > 0 ? alive : PEER_POOL;
};

let gunInstance: any = null;

// ── Exported initializer — call once, Gun connects to live peers only
export const initGun = async (): Promise<void> => {
  if (typeof window === 'undefined' || gunInstance) return;

  const livePeers = await scanPeers();
  console.log(`[GUN] Connecting to ${livePeers.length} live peer(s):`, livePeers);

  const Gun = require('gun');
  require('gun/lib/webrtc');

  gunInstance = Gun({
    peers: livePeers,
    rtc: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] },
    localStorage: false,
    radisk: false,
  });
};

const getGun = () => {
  if (typeof window === 'undefined') return null;
  if (!gunInstance) {
    // Sync fallback if initGun wasn't awaited yet
    const Gun = require('gun');
    require('gun/lib/webrtc');
    gunInstance = Gun({
      peers: PEER_POOL,
      rtc: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] },
      localStorage: false,
      radisk: false,
    });
  }
  return gunInstance;
};

export const getGunNode = (path: string) => {
  const gun = getGun();
  if (!gun) throw new Error('[GUN] Cannot initialize outside browser context');
  return gun.get('neon_chat_universe').get(path);
};
