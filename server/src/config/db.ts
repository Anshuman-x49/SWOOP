import mongoose from 'mongoose';
import env from './env.js';

export async function connectToDB() {
    try {
        await mongoose.connect(env.mongoUri)
        console.log("Connected to database successfully");
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        process.exit(1);
    }
}