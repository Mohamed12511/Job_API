const express=require('express');
const route=express.Router();
const {CheckToken:auth}=require('../../../middleware/authentication');
const {login,register,updateUser}=require('../../../controllers/auth');
route.post('/register',register);
route.post('/login',login);
route.patch('/updateUser',auth,updateUser);
module.exports=route;