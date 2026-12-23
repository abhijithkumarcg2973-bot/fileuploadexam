//import all packages
//loads.env file contents in to process.env by default
require('dotenv').config()
const express=require('express')
const cors=require('cors')
const routes=require('./routes/allRoutes')
const errorMiddleware=require('./middlewares/errorMiddleware')
const path=require('path')
require('./config/db')

//create server using express package
const server=express()

//enable cors in server
server.use(cors())

//parse json to js content
server.use(express.json())

//serve uploaded profile images
server.use('/uploads',express.static(path.resolve(__dirname,'uploads')))

//use routes in server
server.use(routes)

server.get('/',(req,res)=>{
    res.status(200).json({
        success:true,
        message:'Server is running',
        data:null
    })
})

server.use((req,res,next)=>{
    const error=new Error('Route not found.')
    error.statusCode=404
    next(error)
})

server.use(errorMiddleware)

//setup a port number to run server in the internet
const PORT=process.env.PORT

//start server to listen client request to that port/available server in internet
server.listen(PORT,()=>{
    console.log("Server started");
})

