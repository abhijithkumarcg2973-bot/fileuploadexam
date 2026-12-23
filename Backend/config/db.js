const dns=require('dns')
const mongoose=require('mongoose')
dns.setServers(['8.8.8.8','1.1.1.1'])
const connectionString=process.env.DBCONNECTIONSTRING
mongoose.connect(connectionString).then(res=>{
 console.log("Database connection started");
 }).catch(err=>{
    console.log("Database connection failed");
    console.log(err);
 });
 