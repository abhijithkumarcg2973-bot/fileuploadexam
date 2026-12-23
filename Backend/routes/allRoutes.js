const express=require('express')
const userController=require('../controllers/userController')
const authMiddleware = require('../middlewares/authMiddleware')
const multerMiddleware = require('../middlewares/multerMiddleware')
const router= new express.Router()


//register
router.post('/register',userController.registerController)

//login
router.post('/login',userController.loginController)

//google login
router.post('/google-login',userController.googleLoginController)

//user edit
router.put('/user/:id',authMiddleware,multerMiddleware.single('picture'),userController.userEditController)

//profile CRUD
router.post('/api/profiles',multerMiddleware.single('picture'),userController.createProfileController)
router.get('/api/profiles',userController.getProfilesController)
router.get('/api/profiles/:id',userController.getProfileController)
router.put('/api/profiles/:id',authMiddleware,multerMiddleware.single('picture'),userController.updateProfileController)
router.delete('/api/profiles/:id',authMiddleware,userController.deleteProfileController)


module.exports= router