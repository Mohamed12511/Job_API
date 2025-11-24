const express=require('express');
const route=express.Router();
const userRoutes=require('./auth/user_routes');
const jobsRoutes=require('./jobs_routes/crud_job');
const {CheckToken:auth}=require('../../middleware/authentication');
route.use('/auth',userRoutes);
route.use('/jobs',auth,jobsRoutes);

module.exports=route;