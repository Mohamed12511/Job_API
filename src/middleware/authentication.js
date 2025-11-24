const jwt=require('jsonwebtoken');
const {Sen_Info:{JWTSECRET}}=require('../config/server_config');
const {BadRequestError}=require('../errors/index');
const CheckToken=async (req,res,next)=>{
    const auth=req.headers.authorization;
    if(!auth||!auth.startsWith("Bearer ")){
        throw new BadRequestError("Authentication invalid");
    }
    const token=auth.split(' ')[1];
    try{
    const payload=jwt.verify(token,JWTSECRET);
    req.user={userId:payload.userId,name:payload.name};
    next();
    }
    catch(err){
        throw new BadRequestError("Authentication invalid");
    }
};

module.exports={CheckToken};