const User=require('../models/User');
const {StatusCodes}=require('http-status-codes');
const {BadRequestError,UnauthenticatedError}=require('../errors/index');

const register=async(req,res)=>{
    const user=await User.create({...req.body});
    const token=await user.createJWT();
   res.status(StatusCodes.CREATED).json({user:{email:user.email,lastName:user.lastName,
    location:user.location,name:user.name,token}});
};


const login=async(req,res)=>{
    const {email,password}=req.body;
    if(!email||!password)throw new BadRequestError("Please provide Email and Password");
    const user=await User.findOne({email});
    if (!user) throw new UnauthenticatedError("Invalid Credentials");
    const isMatch=await user.comparePassword(password);
    if(!isMatch)throw new UnauthenticatedError("invalid Credantials");
    const token=user.createJWT();
    res.status(StatusCodes.OK).json({user:{email:user.email,lastName:user.lastName,
    location:user.location,name:user.name,token}});
};

const updateUser=async(req,res)=>{
const{name,email,location,lastName}=req.body;
if(!name||!email||!location||!lastName)throw new BadRequestError("Please provide all values");
const user=await User.findOne({_id:req.user.userId})
user.email=email;
user.name=name;
user.location=location;
user.lastName=lastName;
await user.save();
const token=user.createJWT();
res.status(StatusCodes.OK).json({user:{email:user.email,lastName:user.lastName,
    location:user.location,name:user.name,token}});
}
module.exports={login,register,updateUser};