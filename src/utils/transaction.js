import mongoose from "mongoose";

/**
 * Runs a set of operations in a transaction if supported by the MongoDB deployment (e.g. Replica Set).
 * If transactions are not supported (e.g. standalone local MongoDB), it runs the operations without a transaction.
 * 
 * @param {Function} operations - Async function receiving the session object: (session) => Promise<any>
 * @returns {Promise<any>} The result of the operations
 */
export const runInTransaction = async (operations) => {
  const conn = mongoose.connection;
  
  // Check if we are connected to a replica set or mongos
  // The connection configuration/replica set name is usually present in conn.db.databaseName or replica set info.
  // A robust way is to try running the transaction, and if it fails with code 20 (IllegalOperation) or transaction message,
  // we rerun without session/transaction.
  
  let session = null;
  try {
    session = await mongoose.startSession();
    let result;
    
    await session.withTransaction(async () => {
      result = await operations(session);
    });
    
    return result;
  } catch (error) {
    const isStandaloneError = 
      error.message.includes("Transaction numbers are only allowed") ||
      error.code === 20 ||
      error.codeName === "IllegalOperation";
      
    if (isStandaloneError) {
      // Fallback: execute without a transaction session
      console.warn("MongoDB transactions not supported by this server configuration. Falling back to non-transactional execution.");
      return await operations(null);
    }
    
    throw error;
  } finally {
    if (session) {
      session.endSession();
    }
  }
};
