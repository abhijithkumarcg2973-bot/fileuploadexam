import apiService from "../API/apiService";

//register API:called by auth component when register button clicked 

export const registerAPI=async(userData)=>{
    return await apiService("POST","/register",userData)
}
//login API:called by auth component when login button clicked 

export const loginAPI=async(userData)=>{
    return await apiService("POST","/login",userData)
}

//login API:called by auth component when login button clicked 

export const googleLoginAPI=async(userData)=>{
    return await apiService("POST","/google-login",userData)
}

//useredit:called by edit component when update button clicked 

export const userUpdateAPI=async(userId,userData)=>{
    return await apiService("PUT",`/user/${userId}`,userData)
}

