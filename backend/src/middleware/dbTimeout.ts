import mongoose from 'mongoose';

const QUERY_TIMEOUT_MS = 8000;
const AGGREGATE_TIMEOUT_MS = 15000;

// Plugin for regular Queries (find, findOne, findById, countDocuments, etc.)
const queryTimeoutPlugin = (schema: mongoose.Schema) => {
  // Pre-hook for all query types
  schema.pre(
    [
      'find',
      'findOne',
      'findOneAndUpdate',
      'findOneAndDelete',
      'findOneAndReplace',
      'countDocuments',
      'count',
      'updateOne',
      'updateMany',
      'deleteOne',
      'deleteMany',
      'replaceOne',
    ] as any,
    function (this: mongoose.Query<any, any>, next: Function) {
      try {
        // maxTime() DOES exist on Query objects — safe to call
        if (typeof (this as any).maxTime === 'function') {
          (this as any).maxTime(QUERY_TIMEOUT_MS);
        } else {
          // Fallback: set via options
          this.setOptions({ maxTimeMS: QUERY_TIMEOUT_MS });
        }
      } catch (err) {
        // Never crash the app due to timeout middleware
        console.warn('dbTimeout: could not set query timeout', err);
      }
      next();
    }
  );

  // Pre-hook for Aggregate pipelines
  schema.pre('aggregate', function (this: mongoose.Aggregate<any>, next: Function) {
    try {
      // Aggregate uses .option() NOT .maxTime()
      this.option({ maxTimeMS: AGGREGATE_TIMEOUT_MS });
    } catch (err) {
      console.warn('dbTimeout: could not set aggregate timeout', err);
    }
    next();
  });
};

export default queryTimeoutPlugin;
