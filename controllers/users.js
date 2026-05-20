const User = require("../models/user.js");


module.exports.renderSignUp=(req,res)=>{
    res.render("users/signup.ejs")
}
module.exports.signup=async(req,res)=>{
    try{
        let {username,email,password}=req.body
        const newUser = new User({email,username});
        const registerUser =await User.register(newUser,password);
        req.login(registerUser,(err)=>{
            if(err){
                return next(err);
            }
            req.flash("success","Wecome to Stayverse!")
            res.redirect("/listings");
        })
        
    }catch(err){
         req.flash("error",err.message);
         res.redirect("/signup");
    }
    
};

module.exports.renderLoginForm=(req,res)=>{
    res.render("users/login.ejs");
};

module.exports.login=async(req,res)=>{
    req.flash("success","Welcome back to Stayverse!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout=(req,res,next)=>{
    req.logOut((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","You are logOut now!");
        res.redirect("/listings");
    })
};