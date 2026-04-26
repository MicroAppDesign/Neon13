import { SHARD_LIMIT } from './constants';
import { getMessagesFromShard, appendToShard, MessageData } from './indexeddb';

// Memory cache logic to avoid excessive IDB indexing queries on every message
let currentShardIndex = 0;
let currentShardCount = 0;
let isInitialized = false;

export const getCurrentShardId = (): string => {
  return `shard_${currentShardIndex.toString().padStart(4, '0')}`;
};

export const initializeSharding = async () => {
  if (isInitialized) return;
  // Scan until an incomplete shard is found
  let isChecking = true;
  let sIndex = 0;
  
  while (isChecking) {
    const sId = `shard_${sIndex.toString().padStart(4, '0')}`;
    try {
      const messages = await getMessagesFromShard(sId);
      if (messages.length < SHARD_LIMIT) {
        currentShardIndex = sIndex;
        currentShardCount = messages.length;
        isChecking = false;
      } else {
        sIndex++;
      }
    } catch {
       isChecking = false; // Fallback safety
    }
  }
  isInitialized = true;
};

// Core entry node for appending from GunDB -> IndexedDB Shards
export const processIncomingMessage = async (msg: MessageData) => {
  if (!isInitialized) await initializeSharding();

  if (currentShardCount >= SHARD_LIMIT) {
    currentShardIndex++;
    currentShardCount = 0;
  }
  
  const shardId = getCurrentShardId();
  await appendToShard(shardId, msg);
  currentShardCount++;
};
