import mongoose from 'mongoose';
import env from './env.js';

try {
    await mongoose.connect(env.mongoUri)
    console.log("Connected to database successfully");
} catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
}

export const db = mongoose.connection.db!;
