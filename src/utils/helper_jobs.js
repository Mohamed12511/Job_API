const getJobFilters=(status,search,sort,jobType)=>{
    let queryObject={};
    if(status!='all')queryObject.status=status;
    if(jobType!='all')queryObject.jobType=jobType;
    if(search){
        queryObject['position']={$regex:search,$options:'i'};
    }
    let Sort=''
    if(sort==='latest'){
        Sort='createdAt'
    }
    else if(sort==='oldest'){
        Sort='-createdAt';
    }
    else if(sort==='a-z'){
        Sort='position';
    }
    else Sort='-position';
    return {queryObject,Sort};
}
module.exports={getJobFilters};