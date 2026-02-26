import mongoose from 'mongoose';

function connectDB(db_uri) {
      try {
            const conn = mongoose.connect(db_uri);
            console.log('MongoDB Connected: '+ conn.host);
      } catch(error) {
            console.error('DB connection error', error);
            process.exit(1);
      }
}

export default connectDB;