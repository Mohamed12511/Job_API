const {StatusCodes}=require('http-status-codes');
const Job=require('../models/Job');
const {BadRequestError,NotFoundError}=require('../errors/index');
const {getJobFilters}=require('../utils/helper_jobs');
const moment =require('moment');
const mongoose=require('mongoose');

const getJobs=async (req,res)=>{
    const {status,search,sort,jobType}=req.query;
    let {queryObject,Sort}=getJobFilters(status,search,sort,jobType);
    const {userId}=req.user;
    queryObject.createdBy=userId;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const jobs=await Job.find(queryObject).sort(Sort).skip(skip).limit(limit);
    const totalJobs=await Job.countDocuments(queryObject);
    const numOfPages=Math.ceil(totalJobs/limit);
    res.status(StatusCodes.OK).json({jobs,totalJobs,numOfPages});
};

const getJob=async(req,res)=>{
    const {id:jobId}=req.params;
    const {userId}=req.user;// to ensure its own job not to another person 
    const job=await Job.findOne({createdBy:userId,_id:jobId});
    if(!job)throw new NotFoundError(`not job wiht id ${jobId}`);
    res.status(StatusCodes.OK).json({job});
};
const CreateJob=async (req,res)=>{
    req.body.createdBy=req.user.userId;
    const job=await Job.create(req.body);
    res.status(StatusCodes.CREATED).json({job});
};
const UpdateJob=async(req,res)=>{
    const{
    user:{userId},
    body:{company,position},
    params:{id:jobId}
    }=req;
    if(company===''||position==='')throw new BadRequestError("company and position can not be empty");
    const job=await Job.findOneAndUpdate({_id:jobId,createdBy:userId},req.body,{new:true,runValidators:true});
    if(!job)throw new NotFoundError(`not job wiht id ${jobId}`);
    res.status(StatusCodes.OK).json({job});
}
const deleteJob=async(req,res)=>{
     const{
    user:{userId},
    params:{id:jobId}
    }=req;
    const job=await Job.findOneAndDelete({_id:jobId,createdBy:userId});
    if(!job)throw new NotFoundError(`not job wiht id ${jobId}`);
    res.status(StatusCodes.OK).send();
};

const showStats=async(req,res)=>{
    let stats=await Job.aggregate([
        {$match:{createdBy:mongoose.Types.ObjectId(req.user.userId)}},
        {$group:{_id:'$status',count:{$sum:1}}}
    ]);

    stats=stats.reduce((acc,curr)=>{
        acc[curr._id]=curr.count;
        return acc;
    },{});
    const defaultStats={
        pending:stats.pending||0,
        interview:stats.interview||0,
        declined:stats.declined||0
    };
    
     let monthlyApplications=await Job.aggregate([
        {$match:{createdBy:mongoose.Types.ObjectId(req.user.userId)}},
        {$group:
        {
        _id:{year:{$year:'$createdBy'},month:{$month:'$createdAt'}},
        count:{$sum:1},
        },},
        {$sort:{'_id.year':-1,'id.month':-1}},
        {$limit:6}
    ]);

    monthlyApplications=monthlyApplications.map((item)=>{
        const{
         _id:{year,month},
         count,
        }=item;
        const date=moment()
        .month(month-1)
        .year(year)
        .format('MMM Y');
        return {date,count};
    }).reverse();
    console.log(monthlyApplications);

    res.status(StatusCodes.OK).json({defaultStats,monthlyApplications});
};

module.exports={
    getJobs,
    getJob,
    CreateJob,
    UpdateJob,
    deleteJob,
    showStats
};