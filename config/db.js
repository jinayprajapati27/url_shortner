import mongoose from "mongoose";
import dotenv from 'dotenv';

dotenv.config();

export const connection = async() =>{
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connect Successfully');
    } catch (error) {
        console.log(`Error Found : ${error}`);
    }
}; 