import { log } from "console";
import User from "../model/user.model.js";
import crypto from "crypto";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


import dotenv from "dotenv";

dotenv.config();

const registeruser = async (req,res) =>{
    //get data
    const {name,email,password}= req.body;
    //validate
    if(!name || !email || !password){
        return res.status(400).json({
            message: "All Fields are required",
        });
    }
    

    //check if user already exist and if not create a user in database
    try {
        const existuser = await User.findOne({email})
        if (existuser){
            return res.status(400).json({
                message:"User already exists"
            })
        }
        const user = await User.create({
            name,
            email,
            password
        })
        console.log(user);
        
        if(!user){
            return res.status(400).json({
                message:"User not registered"
            })
        }
    const token =   crypto.randomBytes(32).toString("hex")
    console.log(token);
    
    
    // create a verification token
    user.verificationtoken = token
    
    
    // save token in database
    await user.save()
    
    
    // send token as email to user
    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST,
        port: Number(process.env.MAILTRAP_PORT),
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.MAILTRAP_USERNAME,
            pass: process.env.MAILTRAP_PASSWORD,
        },
    });
    
    const mailOption = {
    from: process.env.MAILTRAP_SENDEREMAIL,
    to: user.email,
    subject: "Verify your email",
    text: `Please click on the following link:
    ${process.env.BASE_URL}/api/v1/users/verify/${token}`,
  };
    await transporter.sendMail(mailOption);
    
    // send success status to user
    res.status(201).json({
                message:"User succesfully Registered",
                success:true
            });

    
    } catch (error) {
        res.status(400).json({
                message:"User not registered",
                error,
                success:false
            })
        
    }
    
    
    
};

const verifyuser =async (req,res)=>{
    //get token from url
    //validate token
    //find user based on token
    //if not
    //set isverified field to true
    //remove verification token
    //save
    //return response

    const {token} = req.params;
    console.log(token);
    if(!token){
        return res.status(400).json({
            message:"Inavalid token",
        })
    }
    const user= await User.findOne({verificationtoken: token})
    if (!user){
        return res.status(400).json({
            message:"Inavalid token",
        })
    }
    user.isverified = true
    user.verificationtoken = undefined
    await user.save();
    
}

const login = async (req,res)=>{

    const {email,password}=req.body;
    if (!email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        })
    }
    try {
        const user= await User.findOne({email})
        if(!email){
            return res.status(400).json({
                message:"Invalid email or password"
            })
        }
    const ismatch= await bcrypt.compare(password,user.password)
    console.log(ismatch);

    if(!ismatch){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    //check whether the user is verified or not
    if (!user.isverified){
        return res.status(400).json({
            message:"Check ur mailid to verify"
        })
    }
    //create jwt token
    //create a cookie 
    //push token in the cookie
    
    const token = jwt.sign({id:user._id,role:user.role},
        process.env.JWTSECRET,{
            expiresIn : '24h'
        }
    )
    const cookieoption={
        httpOnly:true,
        secure:true,
        maxAge:24*60*60*1000
    }
    res.cookie("token",token,cookieoption)

    res.status(200).json({
        success:true,
        message:"Login Succesfull",
        token,
        user:{
            id:user._id,
            name: user.name,
            role:user.role,
        }

    });



} 
    
    
    catch (error) {
        res.status(400).json({
            message: "Invalid email or password",
            successs: false
        })
    }

}

const getme = async (req,res)=>{
    try {
        //find user by user.id
        //send user as data 

        const user=await User.findById(req.user.id).select("-password")
        console.log(user);
        
        if(!user){
            return res.status(400).json({
                success:false,
                message:"user not found"
            })
        }

        return res.status(200).json({
            success:true,
            user
        })
    } catch (error) {
        return res.status(400).json({
            message:"user not found",
            success:false,
            
        })
    }
}

const logout = async (req,res)=>{
    try {
        //clear the cookie with token
        res.cookie('token','',{

        })
        return res.status(200).json({
            message:"Logout successful",
            success:true,
            
        })

    } catch (error) {
        return res.status(400).json({
            message:"Logout unsuccessful",
            success:false,
            
        })
        
    }
}


const forgotpass = async (req,res)=>{
    try {
        //get email req.body
        const {email}=req.body;
        console.log(email);
        
        //find user from email
        const user = await User.findOne({email});
        
        if(!user){
            res.status(400).json({
                message:"Invalid email",
            })
        }
        //reset token + reset expiry => date.now+10*60*1000
        const token =   crypto.randomBytes(32).toString("hex")
        user.resetpasstoken=token
        console.log(token);
        

        user.resetpassexpires=Date.now()+10*60*1000;
        
        

        
        //user.save
        await user.save();

        //send mail =>design url
    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST,
        port: Number(process.env.MAILTRAP_PORT),
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.MAILTRAP_USERNAME,
            pass: process.env.MAILTRAP_PASSWORD,
        },
    });   
        
    
    const forgotOption = {
    from: process.env.MAILTRAP_SENDEREMAIL,
    to: user.email,
    subject: "Reset password link",
    text: `Please click on the following link to reset your password:
    ${process.env.BASE_URL}/api/v1/users/resetpassword/${token}`,
    };
    await transporter.sendMail(forgotOption);
    res.status(201).json({
        message:"Reset password mail sent",
        success:true
    })


    } catch (error) {
        res.status(400).json({
        message:"Reset password mail not sent",
        success:false
    })
    }
}

const resetpass = async (req,res)=>{
    try {
        //collect token from params
        //password from req.body
        const {token}=req.params;
        const {password}= req.body;

        try {
            const user = await User.findOne({resetpasstoken:token,
                resetpassexpires:{$gt:Date.now()}
            })
            if(!user){
                res.status(400).json({
                    message: "Invalid token",
                    success:false
                })
            }
            //set password in user
            user.password=password;
            //reset token,reset expiry =>empty
            user.resetpassexpires=undefined;
            user.resetpasstoken=undefined
            await user.save();
            res.status(201).json({
                message:"Password reset succesfull",
                success:true
            })

        } catch (error) {
            res.status(400).json({
                message:"Password reset unsuccesfull",
                success:false
            })
        }
        
    } catch (error) {
        res.status(400).json({
                    success:false,
                    message: "Invalid token",
                    
                })
    }
}


export {registeruser,
    verifyuser,
    login,
    getme,
    logout,
    forgotpass,
    resetpass};