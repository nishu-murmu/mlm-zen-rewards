import type { TreeNode, CacheEntry, CacheOptions } from '../types/tree.types';

/**
 * LRU (Least Recently Used) Cache implementation for tree nodes
 * Automatically evicts least recently used items when max size is reached
 */
export class TreeNodeCache {
  private cache: Map<string, CacheEntry<TreeNode>>;
  private accessOrder: string[];
  private maxSize: number;
  private ttl: number | undefined;

  constructor(options: CacheOptions = { maxSize: 1000 }) {
    this.cache = new Map();
    this.accessOrder = [];
    this.maxSize = options.maxSize;
    this.ttl = options.ttl;
  }

  /**
   * Get a node from cache
   * Updates access order for LRU tracking
   */
  get(nodeId: string): TreeNode | undefined {
    const entry = this.cache.get(nodeId);

    if (!entry) return undefined;

    // Check if entry has expired
    if (this.ttl && Date.now() - entry.timestamp > this.ttl) {
      this.delete(nodeId);
      return undefined;
    }

    // Update access count and order
    this.updateAccessOrder(nodeId);
    entry.accessCount++;
    entry.timestamp = Date.now();

    return entry.data;
  }

  /**
   * Set a node in cache
   * Evicts LRU item if cache is full
   */
  set(nodeId: string, node: TreeNode): void {
    // If item exists, update it
    if (this.cache.has(nodeId)) {
      const entry = this.cache.get(nodeId)!;
      entry.data = node;
      entry.timestamp = Date.now();
      this.updateAccessOrder(nodeId);
      return;
    }

    // If cache is full, evict least recently used
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    // Add new entry
    const entry: CacheEntry<TreeNode> = {
      data: node,
      timestamp: Date.now(),
      accessCount: 0,
    };

    this.cache.set(nodeId, entry);
    this.accessOrder.push(nodeId);
  }

  /**
   * Set multiple nodes at once
   */
  setMany(nodes: TreeNode[]): void {
    nodes.forEach((node) => this.set(node.id, node));
  }

  /**
   * Check if cache contains a node
   */
  has(nodeId: string): boolean {
    if (!this.cache.has(nodeId)) return false;

    const entry = this.cache.get(nodeId)!;

    // Check expiration
    if (this.ttl && Date.now() - entry.timestamp > this.ttl) {
      this.delete(nodeId);
      return false;
    }

    return true;
  }

  /**
   * Delete a specific node from cache
   */
  delete(nodeId: string): boolean {
    const index = this.accessOrder.indexOf(nodeId);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
    return this.cache.delete(nodeId);
  }

  /**
   * Delete multiple nodes
   */
  deleteMany(nodeIds: string[]): void {
    nodeIds.forEach((id) => this.delete(id));
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
  }

  /**
   * Get current cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
    oldestEntry: number;
    newestEntry: number;
  } {
    let totalAccess = 0;
    let oldestTimestamp = Date.now();
    let newestTimestamp = 0;

    this.cache.forEach((entry) => {
      totalAccess += entry.accessCount;
      if (entry.timestamp < oldestTimestamp) oldestTimestamp = entry.timestamp;
      if (entry.timestamp > newestTimestamp) newestTimestamp = entry.timestamp;
    });

    const avgAccess = this.cache.size > 0 ? totalAccess / this.cache.size : 0;

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: avgAccess,
      oldestEntry: this.cache.size > 0 ? Date.now() - oldestTimestamp : 0,
      newestEntry: this.cache.size > 0 ? Date.now() - newestTimestamp : 0,
    };
  }

  /**
   * Get all cached node IDs
   */
  getAllIds(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get all cached nodes
   */
  getAllNodes(): TreeNode[] {
    return Array.from(this.cache.values()).map((entry) => entry.data);
  }

  /**
   * Update the max cache size
   * Evicts items if new size is smaller than current size
   */
  setMaxSize(newMaxSize: number): void {
    this.maxSize = newMaxSize;

    // Evict items if cache is now too large
    while (this.cache.size > this.maxSize) {
      this.evictLRU();
    }
  }

  /**
   * Evict least recently used item
   */
  private evictLRU(): void {
    if (this.accessOrder.length === 0) return;

    const lruId = this.accessOrder.shift()!;
    this.cache.delete(lruId);
  }

  /**
   * Update access order for LRU tracking
   * Moves item to end of order (most recently used)
   */
  private updateAccessOrder(nodeId: string): void {
    const index = this.accessOrder.indexOf(nodeId);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
    this.accessOrder.push(nodeId);
  }

  /**
   * Prune expired entries based on TTL
   */
  pruneExpired(): number {
    if (!this.ttl) return 0;

    let prunedCount = 0;
    const now = Date.now();
    const idsToDelete: string[] = [];

    this.cache.forEach((entry, nodeId) => {
      if (now - entry.timestamp > this.ttl!) {
        idsToDelete.push(nodeId);
      }
    });

    idsToDelete.forEach((id) => {
      this.delete(id);
      prunedCount++;
    });

    return prunedCount;
  }

  /**
   * Get least recently used items (for debugging/testing)
   */
  getLRUItems(count: number): string[] {
    return this.accessOrder.slice(0, count);
  }

  /**
   * Get most recently used items (for debugging/testing)
   */
  getMRUItems(count: number): string[] {
    return this.accessOrder.slice(-count).reverse();
  }
}

// Singleton instance for global use
let globalCacheInstance: TreeNodeCache | null = null;

/**
 * Get or create the global cache instance
 */
export function getGlobalCache(options?: CacheOptions): TreeNodeCache {
  if (!globalCacheInstance) {
    globalCacheInstance = new TreeNodeCache(options || { maxSize: 1000 });
  }
  return globalCacheInstance;
}

/**
 * Reset the global cache instance
 */
export function resetGlobalCache(): void {
  globalCacheInstance = null;
}
