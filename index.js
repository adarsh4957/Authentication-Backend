import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import db from "./utils/db.js";
import cookieParser from "cookie-parser";


// import all routes
import userroutes from "./routes/user.routes.js";

dotenv.config();


const app = express();
app.use(
  cors({
      origin: process.env.BASE_URL,
      credentials: true,
      methods: ["GET", "POST", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
//user routes
app.use("/api/v1/users/", userroutes);

const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('chaicode!!')
});
app.get("/adarsh4957",(req,res)=>{
    res.send("adarsh4957!!!!")
})
console.log();


//connect to db
db();




app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});
