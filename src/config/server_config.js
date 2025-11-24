require('dotenv').config();

const Sen_Info={
    PORT:process.env.PORT,
    MONGO_URL:process.env.MONGO_URL,
    JWTSECRET:process.env.JWTSECRET,
    JWTLIFETIME:process.env.JWTLIFETIME
};
module.exports={Sen_Info};