import express from "express";
import {registeruser,
    verifyuser,
    login,
    getme,
    logout,
    forgotpass,
    resetpass} from "../controller/user.controller.js";
import { isloggedin } from "../middleware/auth.middleware.js";



const router = express.Router();

router.post("/register",registeruser);
router.get("/verify/:token",verifyuser);
router.post("/login",login);
router.get("/profile",isloggedin,getme);
router.get("/logout",isloggedin,logout);
router.post("/forgotpassword",forgotpass);
router.post("/resetpassword/:token",resetpass);



export default router;