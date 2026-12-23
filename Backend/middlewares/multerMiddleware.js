const multer=require('multer')
const path=require('path')
const crypto=require('crypto')
const fs=require('fs')

const uploadDir=path.resolve(__dirname,'..','uploads')
fs.mkdirSync(uploadDir,{recursive:true})

const storage=multer.diskStorage({
    destination:(req,file,callback)=>{
        callback(null,uploadDir)
    },
    filename:(req,file,callback)=>{
        callback(null,`Image-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname).toLowerCase()}`)
    }
})
const fileFilter=(req,file,callback)=>{
    const allowedMimeTypes=['image/jpeg','image/jpg','image/png']
    const allowedExtensions=['.jpg','.jpeg','.png']
    const extension=path.extname(file.originalname).toLowerCase()

    if(allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(extension)){
        callback(null,true)
    }else{
        const error=new Error('Only JPG and PNG images are allowed')
        error.statusCode=400
        callback(error,false)
    }
}

const multerMiddleware=multer({
    storage,fileFilter
})

module.exports=multerMiddleware