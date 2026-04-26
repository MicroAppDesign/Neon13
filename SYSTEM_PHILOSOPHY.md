# SYSTEM_PHILOSOPHY.md
## The Source of Truth — NEON-CHAT

> Anyone touching this codebase must read this first.
> These are not suggestions. These are laws.

---

## LAW I — THE LOGIC LOCKDOWN
### `app/_lib/` is The Spine. It is immutable.

The files inside `app/_lib/` define the core behavior of the network.
**No one modifies these files without explicit architectural review.**

| File | Role |
|---|---|
| `gundb.ts` | P2P network initialization — browser-only, lazy-loaded |
| `indexeddb.ts` | Local persistence layer — append-only |
| `sharding.ts` | Shard management — sequential, no overwrites |
| `security-utils.ts` | Input validation, rate limiting, XSS sanitization |
| `command-parser.ts` | Local command interception before hitting the network |
| `constants.ts` | System-wide configuration values |

---

## LAW II — THE THREE IMMUTABLE RULES OF DATA

### 1. APPEND-ONLY — No Edit, No Delete
```ts
// ✅ CORRECT — append only
store.add({ ...msg, shard_id: shardId });

// ❌ FORBIDDEN — never use put()
store.put({ ...msg });
```
What is written, remains. The network has no memory of forgetting.

### 2. PLAIN-TEXT — No Encryption
This network broadcasts raw, unencrypted data to all peers.
- No `gun/sea` (SEA encryption library)
- No key exchange
- No private channels

Every message is public. Every user knows this before they type.
This is enforced by the manifesto screen on first load.

### 3. CLIENT-ONLY — No Server, No SSR Execution
GunDB, IndexedDB, and WebRTC are **browser APIs**.
They must never execute in a Node.js / Next.js SSR context.

```ts
// SSR guard — always present in gundb.ts
if (typeof window === 'undefined') return null;

// Disk adapter disabled — prevents stats.radata errors
Gun({ radisk: false, localStorage: false, ... });
```

---

## LAW III — THE CLIENT-ONLY P2P ARCHITECTURE

```
┌─────────────────────────────────────────────┐
│                  BROWSER                     │
│                                              │
│  Next.js (UI only)                           │
│       │                                      │
│       ▼                                      │
│  GunDB (lazy init, browser-only)             │
│       │                 │                    │
│       ▼                 ▼                    │
│  WebRTC Peers     Public Relay Peers         │
│  (direct P2P)     (gun-manhattan, etc.)      │
│       │                                      │
│       ▼                                      │
│  IndexedDB (local shard persistence)         │
│  append-only, shard_0000 → shard_N           │
└─────────────────────────────────────────────┘
```

**There is no backend.**
**There is no database server.**
**There is no central authority.**

The user's browser IS the node.

---

---

## LAW IV — THE GHOST PROTOCOL
### "เห็นทุกอย่าง แต่ไม่รู้ว่าเป็นใคร"

นี่คือความตั้งใจสูงสุดของ **Neon13**

> Neon13 ไม่ใช่เครื่องมือซ่อนตัว
> Neon13 คือ **กระจกสะท้อนความจริง** ของอินเทอร์เน็ต

### THE REAL MESSAGE

ทุกอย่างที่คุณพิมพ์บน Neon13 คือสิ่งที่เกิดขึ้นจริงบนอินเทอร์เน็ตทุกวัน —
เพียงแต่ที่นี่เราทำให้มันมองเห็นได้ด้วยตาเปล่า

- ข้อความของคุณ **กระจายไปทุก peer ที่เชื่อมต่ออยู่** ทันที
- ข้อความของคุณ **ลบไม่ได้** ไม่มีวันหาย
- ข้อความของคุณ **ไม่มีการเข้ารหัส** ใครก็อ่านได้
- ชื่อของคุณ **สุ่ม** — แต่ metadata อื่นๆ บนอินเทอร์เน็ตจริงไม่ได้สุ่ม

### THE LESSON

```
สิ่งที่ Neon13 แสดงให้เห็น = สิ่งที่เกิดขึ้นจริงบนอินเทอร์เน็ตทุกวัน
                              เพียงแต่ปกติมันซ่อนอยู่ใต้ UI ที่สวยงาม
```

แพลตฟอร์มทั่วไปไม่ได้ปกป้องข้อมูลคุณ —
พวกมันแค่ซ่อนความจริงไว้ใต้ปุ่ม "Privacy Settings"

**Neon13 ไม่โกหก**

### DESIGN INTENT

- **Plain-text** — เพื่อให้เห็นว่าข้อมูลดิบมันหน้าตาเป็นแบบนี้
- **No delete** — เพื่อให้รู้สึกว่าอินเทอร์เน็ตจำทุกอย่าง
- **Ephemeral username** — เพื่อตัดตัวแปร "ตัวตน" ออก ให้โฟกัสที่ข้อความล้วนๆ
- **Public graph** — เพื่อให้เห็นว่า "public" มันหมายความว่าอะไรจริงๆ

> "ถ้าคุณไม่อยากให้ใครเห็น อย่าพิมพ์มันลงบนอินเทอร์เน็ต"
> — นั่นคือบทเรียนของ Neon13

---

---

## AMENDMENT 001 — PEER POOL INFRASTRUCTURE UPDATE
### Status: APPROVED — Emergency Architectural Review
### Date: 2026-04-16
### Reviewed by: Kiro

**Reason for bypass:** Infrastructure failure. Original peers (`gun-manhattan.herokuapp.com`, `relay.peerjs.com`) were confirmed dead. System was non-functional. No data could sync. This is the only valid reason to modify `_lib/`.

---

### Change 1 — Peer Pool Replacement

**Old peers (dead):**
```ts
// ❌ DEAD — Heroku free tier killed in 2022
'https://gun-manhattan.herokuapp.com/gun'
// ❌ DEAD — no longer active
'https://relay.peerjs.com/gun'
```

**New peer pool (verified Dec 2025):**
```ts
'https://gun.defucc.me/gun'
'https://gun.o8.is/gun'
'https://shogun-relay.scobrudot.dev/gun'
'https://relay.peer.ooo/gun'
```

Source: [https://github.com/amark/gun/wiki/volunteer.dht](https://github.com/amark/gun/wiki/volunteer.dht)

> Volunteer peers have no SLA. Expected lifespan: 6 months – 2 years.
> Monitor the wiki above and update `PEER_POOL` in `gundb.ts` when peers go dark.

---

### Change 2 — Async Peer Health Check (`scanPeers`)

**Problem:** Gun was connecting to dead peers silently, causing empty message feeds with no error.

**Solution:** Before initializing Gun, scan all peers in parallel with a 3-second timeout. Only connect to peers that respond.

```ts
// Runs at app boot — browser only
const livePeers = await scanPeers(); // filters dead peers
gunInstance = Gun({ peers: livePeers, ... });
```

**Fallback:** If ALL peers fail (user is offline, or all relays are down), Gun initializes with the full `PEER_POOL` anyway. Gun will keep retrying internally — no crash.

**What was NOT changed:**
- `store.add` immutability — untouched
- SSR guard (`typeof window === 'undefined'`) — untouched
- `radisk: false` — untouched
- `localStorage: false` — untouched
- No encryption added
- No identity tracking added
- Ghost Protocol — untouched

---

### Maintenance Protocol

When peers go dark, the update procedure is:
1. Check [volunteer.dht wiki](https://github.com/amark/gun/wiki/volunteer.dht) for active peers
2. Update `PEER_POOL` array in `app/_lib/gundb.ts`
3. Document the change in this file under a new `AMENDMENT` entry
4. Commit with message: `fix(spine): update peer pool — [reason]`

---

## DEVELOPMENT RULES

| Zone | Rule |
|---|---|
| `app/_lib/` | 🔒 READ ONLY — discuss before touching |
| `app/_components/` | ✅ UI changes allowed |
| `app/globals.css` | ✅ Style changes allowed |
| `app/page.tsx` | ✅ Layout changes allowed |
| `app/layout.tsx` | ✅ Layout changes allowed |

---

## STACK

- **Framework**: Next.js (App Router, client components only)
- **P2P Layer**: GunDB + WebRTC
- **Persistence**: IndexedDB (browser-native)
- **Styling**: Tailwind CSS + custom CSS (cyberpunk terminal aesthetic)
- **Language**: TypeScript

---

*Last updated by: Kiro*
*Version: 1.0.0*
