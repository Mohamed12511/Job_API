const { StatusCodes } = require('http-status-codes');

const errHandlerMiddleware = (err, req, res, next) => {
  let customError={
    statusCode:err.statusCode||StatusCodes.INTERNAL_SERVER_ERROR,
    msg:err.message||"something went wrong please try again later"
  }
  if(err.name==="ValidationError"){
    customError.msg=Object.values(err.errors).map((item)=>item.message).join(',');
    customError.statusCode=StatusCodes.BAD_REQUEST;
  }
  if(err.name==="CastError"){
    customError.msg=`not item found with id ${err.value} `;
    customError.statusCode=StatusCodes.NOT_FOUND;
  }
  if(err.code&&err.code===1100){
    customError.msg= `Dublicate Value enterd for ${Object.keys(err.keyValue)} field please choose another value`;
    customError.statusCode=StatusCodes.BAD_REQUEST;
  }
  return res.status(customError.statusCode).json({msg:customError.msg});
};

module.exports = { errHandlerMiddleware };
