import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();


//export a func that connects to db
const db = () =>{
    mongoose
    .connect(process.env.MONGO_URL)
    .then(()=>{
        console.log("Connected to mongodb");  
    })
    .catch((err)=>{
        console.log("Error connecting mongodb");
        
    })
}

export default db;


