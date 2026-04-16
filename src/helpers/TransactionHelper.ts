import mongoose from 'mongoose';

/**
 * MongoDB Transaction Helper
 * Provides utilities for managing database transactions across microservices
 */

export interface TransactionOptions {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
}

export class TransactionHelper {
  private static defaultOptions: TransactionOptions = {
    maxRetries: 3,
    retryDelay: 1000,
    timeout: 30000
  };

  /**
   * Execute a function within a MongoDB transaction
   * @param session - MongoDB session
   * @param fn - Function to execute within transaction
   * @param options - Transaction options
   */
  static async withTransaction<T>(
    session: mongoose.ClientSession,
    fn: (session: mongoose.ClientSession) => Promise<T>,
    options: TransactionOptions = {}
  ): Promise<T> {
    const opts = { ...this.defaultOptions, ...options };
    
    try {
      await session.startTransaction();
      const result = await fn(session);
      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    }
  }

  /**
   * Execute a function with automatic session management
   * @param fn - Function to execute within transaction
   * @param options - Transaction options
   */
  static async executeWithTransaction<T>(
    fn: (session: mongoose.ClientSession) => Promise<T>,
    options: TransactionOptions = {}
  ): Promise<T> {
    const session = await mongoose.startSession();
    const opts = { ...this.defaultOptions, ...options };
    
    try {
      // Check if MongoDB supports transactions (replica set or sharded cluster)
      const isReplicaSet = await this.isReplicaSet();
      
      if (isReplicaSet) {
        return await this.withTransaction(session, fn, opts);
      } else {
        // For standalone MongoDB, execute without transaction
        console.warn('⚠️ MongoDB is running as standalone. Transactions are not supported. Executing without transaction.');
        return await fn(session);
      }
    } finally {
      await session.endSession();
    }
  }

  /**
   * Execute multiple operations atomically
   * @param operations - Array of operations to execute
   * @param options - Transaction options
   */
  static async executeAtomicOperations<T>(
    operations: Array<(session: mongoose.ClientSession) => Promise<any>>,
    options: TransactionOptions = {}
  ): Promise<T[]> {
    return await this.executeWithTransaction(async (session) => {
      const results: T[] = [];
      
      for (const operation of operations) {
        const result = await operation(session);
        results.push(result);
      }
      
      return results;
    }, options);
  }

  /**
   * Retry transaction on transient errors
   * @param fn - Function to execute within transaction
   * @param options - Transaction options
   */
  static async executeWithRetry<T>(
    fn: (session: mongoose.ClientSession) => Promise<T>,
    options: TransactionOptions = {}
  ): Promise<T> {
    const opts = { ...this.defaultOptions, ...options };
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= opts.maxRetries!; attempt++) {
      try {
        return await this.executeWithTransaction(fn, options);
      } catch (error) {
        lastError = error as Error;
        
        // Check if error is retryable
        if (this.isRetryableError(error) && attempt < opts.maxRetries!) {
          console.warn(`Transaction attempt ${attempt} failed, retrying...`, error);
          await this.delay(opts.retryDelay! * attempt);
          continue;
        }
        
        throw error;
      }
    }
    
    throw lastError || new Error('Transaction failed after all retries');
  }

  /**
   * Check if error is retryable
   */
  private static isRetryableError(error: any): boolean {
    if (!error) return false;
    
    // MongoDB transient errors
    const retryableErrors = [
      'TransientTransactionError',
      'WriteConflict',
      'LockTimeout',
      'NoSuchTransaction',
      'TransactionTooOld'
    ];
    
    return retryableErrors.some(errType => 
      error.message?.includes(errType) || 
      error.codeName === errType ||
      error.code === 112 // WriteConflict
    );
  }

  /**
   * Delay execution
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Check if MongoDB is running as a replica set or sharded cluster
   */
  private static async isReplicaSet(): Promise<boolean> {
    try {
      const adminDb = mongoose.connection.db.admin();
      const serverStatus = await adminDb.serverStatus();
      
      // Check if it's a replica set member
      if (serverStatus.repl && serverStatus.repl.setName) {
        return true;
      }
      
      // Check if it's a sharded cluster
      if (serverStatus.process && serverStatus.process.includes('mongos')) {
        return true;
      }
      
      return false;
    } catch (error) {
      console.warn('⚠️ Could not determine MongoDB topology, assuming standalone:', error);
      return false;
    }
  }

  /**
   * Create a new session
   */
  static async createSession(): Promise<mongoose.ClientSession> {
    return await mongoose.startSession();
  }

  /**
   * End a session
   */
  static async endSession(session: mongoose.ClientSession): Promise<void> {
    await session.endSession();
  }
}

/**
 * Decorator for transaction methods
 */
export function withTransaction(options: TransactionOptions = {}) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      return await TransactionHelper.executeWithTransaction(
        async (session) => {
          return await method.apply(this, [...args, session]);
        },
        options
      );
    };
  };
}

export default TransactionHelper;
