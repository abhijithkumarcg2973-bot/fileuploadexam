import React, { useEffect, useState } from 'react'
import Header from '../Components/Header'
import Footer from '../../Components/Footer'
import { FaCircleCheck } from 'react-icons/fa6'
import Edit from '../Components/Edit'
import UploadBooks from '../Components/UploadBooks'
import UploadStatus from '../Components/UploadStatus'
import PurchaseHistory from '../Components/PurchaseHistory'
import axiosInstance from '../../API/axiosinstance'


function Profile() {
  const[currentTab,setCurrentTab]=useState(1)
  const [username,setUsername]=useState("")
  const [dp,setDp]=useState("")
  const [bio,setBio]=useState("")
  const pictureUrl=(picture)=>{
    if(!picture) return "https://s.pngkit.com/png/small/72-729613_icons-logos-emojis-user-icon-png-transparent.png"
    if(picture.startsWith("http")) return picture
    return `${axiosInstance.defaults.baseURL}${picture.startsWith("/uploads/")?picture:`/uploads/${picture}`}`
  }

 useEffect(()=>{
     if(sessionStorage.getItem("token")&& sessionStorage.getItem("users")){
      const user=JSON.parse(sessionStorage.getItem("users"))
      setDp(user?.picture)
      setUsername(user?.username)
      setBio(user?.bio)
     }
  },[])


  return (
    <>
    <Header/>
      <div style={{height:'200px'}} className='bg-black'></div>
       <div style={{height:'230px',width:'230px',borderRadius:'50%',marginLeft:'75px',marginTop:'-130px'}} className='bg-white p-3'>
        <img style={{height:'200px',width:'200px',borderRadius:'50%'}}  src={pictureUrl(dp)}alt="user" />
       </div>
       <div className='flex justify-between px-20 mt-5
       '>
        <div className='flex items-center'>
          <h1 className='font-bold md:text-3xl text-2xl'>{username}</h1>
          <FaCircleCheck className='text-blue-500 ms-3'/>
        </div>
       <Edit/>
       </div>
       <p className='text-xl font-bold px-20 mt-5'>{bio}</p>
       <p className='text-justify md:px-20 px-5 my-5'>This is your personal space where you can manage your account,explore your reading Activity,track your orders,and save books you love. Whether you're building a wishlist,
      discovering new arrivals,or reviewing your recent purchases,this page keeps everything organized and easy to access.Your reading journey continues here - enjoy exploring
      discovering,and collecting stories that inspire you.</p>
    <div className='flex justify-center items-center my-8 font-bold text-lg'>
      <p onClick={()=>(setCurrentTab(1))} className={currentTab==1?'p-4 border-gray-200 border-l border-t border-r rounded cursor-pointer':'p-4 border-gray-200 border-b rounded cursor-pointer'}>Upload book</p>
      <p onClick={()=>(setCurrentTab(2))} className={currentTab==2?'p-4 border-gray-200 border-l border-t border-r rounded cursor-pointer':'p-4 border-gray-200 border-b rounded cursor-pointer'}>Upload Book Status</p>
      <p onClick={()=>(setCurrentTab(3))} className={currentTab==3?'p-4 border-gray-200 border-l border-t border-r rounded cursor-pointer':'p-4 border-gray-200 border-b rounded cursor-pointer'}>Purchase History</p>
    </div>
    {currentTab==1 && <div><UploadBooks/></div>}
    {currentTab==2 && <div><UploadStatus/></div>}
    {currentTab==3 && <div><PurchaseHistory/></div>}
    <Footer/>
    </>
  )
}

export default Profile
