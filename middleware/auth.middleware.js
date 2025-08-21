import jwt from "jsonwebtoken";
export const isloggedin = async (req,res,next)=>{
    try {
        //take token as input from cookie
        //verify token with secret key
        //pass decoded one to req.user
        //next()
        console.log(req.cookies);
        let token = req.cookies?.token
        console.log("token found: ",token ? "yes" :"no");
        if(!token){
            console.log("no token");
            return res.status(401).json({
                success:false,
                message:"Authentication failed"
            })
            
        }
    
    const decoded = jwt.verify(token,process.env.JWTSECRET)
    console.log("decoded data",decoded);
    req.user = decoded
    


    next();
    } catch (error) {
        console.log("Auth middleware failure");
        res.status(500).json({
            success:false,
            message:"Internal server error"
        })
        next();
        
        
    }
    
    
    
};