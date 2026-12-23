import { useFormik } from 'formik'
import React, { useState } from 'react'
import { FaEye, FaEyeSlash, FaUser } from 'react-icons/fa'
import { Link, useNavigate } from 'react-router-dom'
import * as Yup from 'yup'
import { googleLoginAPI, loginAPI, registerAPI } from '../services/allApi'
import { ToastContainer, toast } from 'react-toastify';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";

function Auth({insideRegister}) {
  const [togglePasswordType,setTogglePasswordType]=useState(false)
  const navigate=useNavigate()

  const formik=useFormik({
    initialValues:{
      username:"Demo",
      email:"",
      password:""
    },
    validationSchema:Yup.object({
      username:Yup.string().min(3,"Must be atleast 3 characters").required("required"),
      email:Yup.string().email("Invalid Email").required("required"),
      password:Yup.string().required("required")
    }),
    onSubmit:(values,{resetForm})=>{
      console.log(values);
     if(insideRegister){
      handleRegister(values)
     }else{
      console.log("Login Api call");
      handleLogin(values)
    }
    resetForm()
     }
  })

  const handleLogin=async (userData)=>{
    const result=await loginAPI(userData)
    console.log(result);
    if(result.status==200){
      toast.success("Login successfull")
      const {user,token}=result.data.data
      sessionStorage.setItem("token",token)
      sessionStorage.setItem("users",JSON.stringify(user))
      setTimeout(() => {
        if(user.role=='admin'){
        navigate('/admin')
      }else{
        navigate('/')
      }
      },2500);
    }else{
      toast.error(result.response?.data?.message || "Login failed")
    }
  }

  const handleRegister=async(userData)=>{
    const result=await registerAPI(userData)
    console.log(result);
    if(result.status===201){
       toast.success("Register successfull...Please login")
    }else{
       toast.error(result.response?.data?.message || "Registration failed")
    }
    navigate('/login')
  }

  const handleGoogleLogin=async(credentialResponse)=>{
   console.log(credentialResponse);

   const {email,name,picture}=jwtDecode(credentialResponse.credential)
   console.log(email,name,picture);

   //api call
   const result=await googleLoginAPI({username:name,email,picture,password:"googlePassword"})
   if(result.status==200){
    toast.success("Login successfull")
    const {user,token}=result.data.data
    sessionStorage.setItem("token",token)
    sessionStorage.setItem("users",JSON.stringify(user))
    setTimeout(() => {
      if(user.role=='admin'){
      navigate('/admin')
    }else{
      navigate(('/'))
    }
    }, 2500);
   }
  }
  return (
    <div className='w-full min-h-screen flex justify-center items-center bg-[url(landing.png)] bg-cover bg-center text-white'>
      <div className='p-10'>
        <h1 className='font-bold text-3xl text-center'>BOOKSTORE</h1>
        <div style={{width:'400px'}} className='bg-black text-white p-5 flex justify-center items-center flex-col my-5'>
          <div style={{width:'80px' , height:'80px', borderRadius:'50%'}} className='border mb-5 flex justify-center items-center'>
            <FaUser className='text-3xl'/>
          </div>
          <h1 className='text-2xl'>{insideRegister?"Register":"Login"}</h1>
          <form onSubmit={formik.handleSubmit} className='my-5 w-full'>
            {/*Username*/}
            {
              insideRegister &&
              <>
              <input name='username' value={formik.values.username} onChange={formik.handleChange} type="text" placeholder='Username' className='bg-white text-black p-2 my-5 w-full rounded' />
              <div className='text-yellow-400 text-xs mb-4'>{formik.errors.username}</div>
              </>
            }
            {/*Email*/}
            <input name='email' value={formik.values.email} onChange={formik.handleChange} type="email" placeholder='E-Mail' className='bg-white text-black p-2 mb-5 w-full rounded' />
            <div className='text-yellow-400 text-xs mb-4'>{formik.errors.email}</div>
              
            {/*Password*/}
              <div className='flex items-center'>
              <input name='password' value={formik.values.password} onChange={formik.handleChange} type={togglePasswordType ? "text":"password"} placeholder='Password' className='bg-white text-black p-2 mb-5 w-full rounded' />
              {
                togglePasswordType ?
                <FaEyeSlash onClick={()=>setTogglePasswordType(!togglePasswordType)} className='text-gray-500 cursor pointer' style={{marginLeft:'-25px',marginTop:'-20px'}}/>
                :
                <FaEye onClick={()=>setTogglePasswordType(!togglePasswordType)} className='text-gray-500 cursor-pointer' style={{marginLeft:'-25px',marginTop:'-20px'}}/>
            }
            </div>  
             <div className='text-yellow-400 text-xs mb-4'>{formik.errors.password}</div>
            {/*Forgot password*/}
            <div className='flex justify-between mb-5'>
               <p className='text-xs text-orange-300'>*Never Share your password with others.</p>
               {!insideRegister &&
                <button className='text-xs underline'>Forgot password</button>
                }
           </div> 
           {/*Login/Register button*/}
           <div className='my-5 text-center'>
             {
              insideRegister?
              <button type='submit' className='bg-green-800 w-full p-2 rounded'>Register</button>
              :
              <button type='submit' className='bg-green-800 w-full p-2 rounded'>Login</button>
             }
          </div>  
          {/*Google Authentication*/}
          {
            !insideRegister &&
            <div className='text-center my-5'>
              <p>---------------------------------------or---------------------------------------</p>
              <div className='flex justify-center items-center w-full mt-2'>
               <GoogleLogin
                  onSuccess={credentialResponse => {
                 handleGoogleLogin(credentialResponse);
               }}
               onError={() => {
                 console.log('Login Failed');
               }}
               />
              </div>
            </div>
          }  
          {/*New/already user*/}
          <div className='text-center'>
            {
              insideRegister?
              <p className='text-blue-500'>Existing User? <Link to={'/login'} className='ms-4 underline'>Login</Link> </p>
              :
              <p className='text-blue-500'>New User? <Link to={'/register'} className='ms-4 underline'>Register</Link> </p>
            }
          </div> 
        </form>
        </div>
      </div>
      <ToastContainer position='top-center' theme='colored' autoClose={3000}/>
     </div>
  )
}

export default Auth
