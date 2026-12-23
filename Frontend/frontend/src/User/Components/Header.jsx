import React, { useEffect, useState } from 'react'
import { FaBars, FaFacebookSquare, FaInstagram, FaPowerOff, FaUser } from 'react-icons/fa'
import { FaGear, FaXTwitter } from 'react-icons/fa6'
import { Link } from 'react-router-dom'
import axiosInstance from '../../API/axiosinstance'

function Header() {
  const [toggle,settoggle]= useState(false)
  const [dp,setDp]=useState("")
  const [token,setToken]=useState("")
  const [dropDown,setDropdown]=useState(false)
  const [userId,setUserId]=useState("")
  useEffect(()=>{
     if(sessionStorage.getItem("token")&& sessionStorage.getItem("users")){
      const userToken=sessionStorage.getItem("token")
      const user=JSON.parse(sessionStorage.getItem("users"))
      setDp(user?.picture)
      setToken(userToken)
      setUserId(user?._id)
     }
  },[token])
 
  
  return (
    <>
      {/*Header top part */}
      <div className='grid grid-cols-3 p-3'>
       {/*Logo*/}
       <div className='flex items-center'>
        <img width={'50px'} height={'50px'} src="https://png.pngtree.com/png-clipart/20231016/original/pngtree-3d-rendering-three-books-isolated-png-image_13321592.png" alt="logo" />
        <h1 className='text-2xl ms-3 font-bold md:hidden'>BOOKSTORE</h1>
       </div>
      {/*Title*/}
      <div className='md:flex justify-center items-center hidden'>
        <h1 className='text-3xl font-bold'>BOOK STORE</h1>
      </div>
      {/*Login*/}
      <div className='md:flex items-center justify-end hidden'>
        <FaInstagram/>
        <FaXTwitter/>
        <FaFacebookSquare/>
  {!token ?        
  <Link to={'/login'} className='flex justify-center items-center ms-5 border rounded px-3 py-2 hover:bg-black hover:text-white'> <FaUser className='me-1'/> Login</Link>
  :
  <div>
    {/*profile icon*/}
    <button onClick={()=>setDropdown(!dropDown)} className='shadow-sm rounded hover:bg-gray-100 ms-1 p-1'>
      <img width={'40px'} height={'40px'} style={{borderRadius:'50%'}} src={!dp?"https://s.pngkit.com/png/small/72-729613_icons-logos-emojis-user-icon-png-transparent.png":dp.startsWith("http")?dp:dp.startsWith("/uploads/")?`${axiosInstance.defaults.baseURL}${dp}`:`${axiosInstance.defaults.baseURL}/uploads/${dp}`} alt="profile icon" />
    </button>
    {/*dropdown menu*/}
    {dropDown &&
      <div className='bg-white absolute right-0 z-10 w-40 p-2 shadow rounded mt-2 ring-1 ring-black/2'>
      {/*profile link*/}
      <Link to={`/profile/${userId}`} className='flex items-center text-gray-600 text-sm px-3 py-2'><FaGear className='me-1'/>Profile</Link>
      {/*logout button*/}
      <button className='flex items-center text-gray-600 text-sm px-3 py-2'><FaPowerOff className='me-1'/>Logout</button>
    </div>
    }
  </div>

  }      
    </div>
      </div>
      {/*Navigation part*/}
      <nav className='bg-black w-full text-white md:flex justify-center items-center p-3'>
        {/*Menu & login at small screen */}
        <div className='flex justify-between items-center text-2xl md:hidden'>
          <button onClick={()=>settoggle(!toggle)}> <FaBars/> </button>
        {!token ?        
            <Link to={'/login'} className='flex justify-center items-center ms-5 border rounded px-3 py-2 hover:bg-black hover:text-white'> <FaUser className='me-1'/> Login</Link>
              :
            <div>
    {/*profile icon*/}
    <button onClick={()=>setDropdown(!dropDown)} className='shadow-sm rounded hover:bg-gray-100 ms-1 p-1'>
      <img width={'40px'} height={'40px'} style={{borderRadius:'50%'}} src={!dp?"https://s.pngkit.com/png/small/72-729613_icons-logos-emojis-user-icon-png-transparent.png":dp.startsWith("http")?dp:dp.startsWith("/uploads/")?`${axiosInstance.defaults.baseURL}${dp}`:`${axiosInstance.defaults.baseURL}/uploads/${dp}`} alt="profile icon" />
    </button>
    {/*dropdown menu*/}
    {dropDown &&
      <div className='bg-white absolute right-0 z-10 w-40 p-2 shadow rounded mt-2 ring-1 ring-black/2'>
      {/*profile link*/}
      <Link to={`/profile/${userId}`} className='flex items-center text-gray-600 text-sm px-3 py-2'><FaGear className='me-1'/>Profile</Link>
      {/*logout button*/}
      <button className='flex items-center text-gray-600 text-sm px-3 py-2'><FaPowerOff className='me-1'/>Logout</button>
    </div>
    }
  </div>

  }      
       </div>
        <ul className={toggle?'flex flex-col':'md:flex hidden'}>
          <li><Link to={'/'} className='md:mx-4'>HOME</Link></li>
          <li><Link to={'/books'} className='md:mx-4'>BOOKS</Link></li>
          <li><Link to={'/contact'} className='md:mx-4'>CONTACT</Link></li>
        </ul>

      </nav>
    </>
  )
}

export default Header
