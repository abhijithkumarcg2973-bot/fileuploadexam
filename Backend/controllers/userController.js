const users = require('../models/userModel')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const fs = require('fs')
const path = require('path')

const asyncHandler = (handler) => (req, res, next) => {
  return Promise.resolve(handler(req, res, next)).catch(next)
}

const httpError = (message, statusCode) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

const sendSuccess = (res, statusCode, message, data) => {
  res.status(statusCode).json({ success: true, message, data })
}

const publicUser = (user) => {
  const result = user.toObject ? user.toObject() : { ...user }
  delete result.password
  return result
}

const getUploadedPicture = (req) => req.file ? `/uploads/${req.file.filename}` : undefined

const deleteLocalPicture = async (picture) => {
  if (typeof picture !== 'string' || !picture.startsWith('/uploads/')) {
    return
  }

  const filename = picture.slice('/uploads/'.length)
  if (!filename || filename !== path.basename(filename)) {
    return
  }

  try {
    await fs.promises.unlink(path.resolve(__dirname, '..', 'uploads', filename))
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error
    }
  }
}

exports.registerController = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body || {}
  if (!username || !email || !password) {
    throw httpError('Username, email, and password are required.', 400)
  }

  const existingUser = await users.findOne({ email })

  if (existingUser) {
    throw httpError('User already exists. Please log in.', 400)
  }

  const encryptedPassword = await bcrypt.hash(password, 10)
  const newUser = await users.create({ username, email, password: encryptedPassword })
  sendSuccess(res, 201, 'User created successfully', publicUser(newUser))
})

exports.loginController = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    throw httpError('Email and password are required.', 400)
  }

  const existingUser = await users.findOne({ email })
  if (!existingUser || !(await bcrypt.compare(password, existingUser.password))) {
    throw httpError('Invalid email or password.', 401)
  }

  const token = jwt.sign(
    { userMail: existingUser.email, role: existingUser.role },
    process.env.JWTSECRET
  )
  sendSuccess(res, 200, 'Login successful', { user: publicUser(existingUser), token })
})

exports.googleLoginController = asyncHandler(async (req, res) => {
  const { email, password, username, picture } = req.body || {}
  if (!email || !password || !username) {
    throw httpError('Username, email, and password are required.', 400)
  }

  let user = await users.findOne({ email })
  if (user) {
    if (picture) {
      user.picture = picture
      await user.save()
    }
  } else {
    const encryptedPassword = await bcrypt.hash(password, 10)
    user = await users.create({ username, email, password: encryptedPassword, picture })
  }

  const token = jwt.sign(
    { userMail: user.email, role: user.role },
    process.env.JWTSECRET
  )
  sendSuccess(res, 200, 'Login successful', { user: publicUser(user), token })
})

exports.createProfileController = asyncHandler(async (req, res) => {
  const { username, email, password, bio, role, picture } = req.body || {}
  if (!username || !email || !password) {
    throw httpError('Username, email, and password are required.', 400)
  }

  if (role && role !== 'user' && req.auth?.role !== 'admin') {
    throw httpError('Only an admin can assign this role.', 400)
  }

  const existingUser = await users.findOne({ email })
  if (existingUser) {
    throw httpError('A profile with this email already exists.', 400)
  }

  const encryptedPassword = await bcrypt.hash(password, 10)
  const profile = await users.create({
    username,
    email,
    password: encryptedPassword,
    bio,
    role: req.auth?.role === 'admin' && role ? role : 'user',
    picture: getUploadedPicture(req) || picture
  })
  sendSuccess(res, 201, 'Profile created successfully', publicUser(profile))
})

exports.getProfilesController = asyncHandler(async (req, res) => {
  const profiles = await users.find().select('-password')
  sendSuccess(res, 200, 'Profiles fetched successfully', profiles)
})

exports.getProfileController = asyncHandler(async (req, res) => {
  const profile = await users.findById(req.params.id).select('-password')
  if (!profile) {
    throw httpError('Profile not found.', 404)
  }
  sendSuccess(res, 200, 'Profile fetched successfully', profile)
})

exports.updateProfileController = asyncHandler(async (req, res) => {
  const profile = await users.findById(req.params.id)
  if (!profile) {
    throw httpError('Profile not found.', 404)
  }
  if (req.auth?.userMail !== profile.email && req.auth?.role !== 'admin') {
    throw httpError('You are not authorized to update this profile.', 403)
  }

  const { username, email, password, bio, role, picture } = req.body || {}
  const hasEditableField = [username, email, password, bio, role, picture].some(
    (value) => value !== undefined
  ) || Boolean(req.file)
  if (!hasEditableField) {
    throw httpError('Provide at least one profile field to update.', 400)
  }

  if (role !== undefined && req.auth?.role !== 'admin') {
    throw httpError('Only an admin can update a profile role.', 400)
  }
  if (email !== undefined && email !== profile.email) {
    const existingProfile = await users.findOne({
      email,
      _id: { $ne: profile._id }
    })
    if (existingProfile) {
      throw httpError('A profile with this email already exists.', 400)
    }
  }

  const previousPicture = profile.picture
  if (username !== undefined) profile.username = username
  if (email !== undefined) profile.email = email
  if (password !== undefined) {
    if (!password) throw httpError('Password cannot be empty.', 400)
    profile.password = await bcrypt.hash(password, 10)
  }
  if (bio !== undefined) profile.bio = bio
  if (role !== undefined) profile.role = role
  if (picture !== undefined) profile.picture = picture
  if (req.file) profile.picture = getUploadedPicture(req)

  await profile.save()
  if (req.file && previousPicture !== profile.picture) {
    await deleteLocalPicture(previousPicture)
  }
  sendSuccess(res, 200, 'Profile updated successfully', publicUser(profile))
})

exports.deleteProfileController = asyncHandler(async (req, res) => {
  const profile = await users.findById(req.params.id)
  if (!profile) {
    throw httpError('Profile not found.', 404)
  }
  if (req.auth?.userMail !== profile.email && req.auth?.role !== 'admin') {
    throw httpError('You are not authorized to delete this profile.', 403)
  }

  await profile.deleteOne()
  await deleteLocalPicture(profile.picture)
  sendSuccess(res, 200, 'Profile deleted successfully', publicUser(profile))
})

exports.userEditController = exports.updateProfileController
