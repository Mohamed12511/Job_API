const mongoose=require('mongoose');
const bcrypt = require('bcryptjs');
const jwt=require('jsonwebtoken');
const {Sen_Info:{JWTSECRET,JWTLIFETIME}}=require('../config/server_config');

const UserSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        minlength:3,
        maxlength:50
    },
     email:{
        type:String,
        required:true,
        unique:true,
        match:[/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,"Invalid email format"]
    },
     password:{
        type:String,
        required:true,
        minlength:6
    },
    lastName:{
        type:String,
        trim:true,
        maxlength:20,
        default:"lastName"
    },
    location:{
        type:String,
        trim:true,
        maxlength:20,
        default:"location"
    }
});

UserSchema.pre('save',async function(next){
      if (!this.isModified('password')) return;
        const salt=await bcrypt.genSalt(10);
        const hashingPassword=await bcrypt.hash(this.password,salt);
        this.password=hashingPassword;
        next();
});

UserSchema.methods.createJWT=function () {
    return jwt.sign({userId:this._id,name:this.name},JWTSECRET,{expiresIn:JWTLIFETIME});
};

UserSchema.methods.comparePassword=async function(pass){
    const isMatch=await bcrypt.compare(pass,this.password);
    return isMatch;
}

module.exports=mongoose.model("User",UserSchema);