const jwt=require('jsonwebtoken')

const authMiddleware=(req,res,next)=>{
    const authorization=req.get('authorization')
    const parts=authorization ? authorization.trim().split(/\s+/) : []

    if(parts.length!==2 || parts[0].toLowerCase()!=='bearer' || !parts[1]){
      const error=new Error('Authorization token is missing or malformed.')
      error.statusCode=401
      return next(error)
    }

    try{
      const jwtResponse=jwt.verify(parts[1],process.env.JWTSECRET)
      req.auth=jwtResponse
      req.payload=jwtResponse.userMail
      next()
    }catch(error){
      error.statusCode=401
      next(error)
    }
}
module.exports=authMiddleware