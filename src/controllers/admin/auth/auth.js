const { Op } = require('sequelize')
const { validationResult } = require('express-validator')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const db = require('../../../models')
const { response } = require('../../../constant')

const { pagination } = require('../../../utils')

const { user: userModel } = db

const SECRET = process.env.SECRET_JWT || 'mysecret'
const REFRESH_SECRET = process.env.REFRESH_JWT || 'myrefreshsecret'

const loginUser = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    const { email, password } = req.body

    // 1. Check if user exists
    const user = await userModel.findOne({ where: { email } })
    if (!user) {
      return response('mobile-api', req, res, true, 202, 'userNotFound')
    }

    // 2. Compare passwords
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return response('mobile-api', req, res, false, 401, 'incorrectPassword')
    }

    // 3. Generate tokens
    const token = jwt.sign({ email }, SECRET, { expiresIn: '24h' })
    const refreshToken = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: '365d' })

    const tokenTime = jwt.verify(token, SECRET)
    const refreshTokenTime = jwt.verify(refreshToken, REFRESH_SECRET)

    return response('mobile-api', req, res, true, 200, 'loginSuccess', {
      id: user.id,
      name: user.name,
      email: user?.email,
      token,
      token_exp_time: tokenTime.exp,
      refresh_token: refreshToken,
      refresh_token_exp_time: refreshTokenTime.exp
    })
  } catch (error) {
    return response('mobile-api', req, res, false, 500, 'loginFailed', error)
  }
}

// Verify User JWT and return user data
const verifyToken = async (req, res) => {
  const authHeader = req.headers.authorization

  const bearer = 'Bearer '
  if (!authHeader || !authHeader.startsWith(bearer)) {
    return response('mobile-api', req, res, false, 401, 'accessDenied')
  }
  const token = authHeader.replace(bearer, '')
  try {
    const decoded = jwt.verify(token, SECRET)

    const userData = {}
    if (!decoded) {
      return response('mobile-api', req, res, false, 401, 'invalidToken')
    } else {
      const findData = await userModel.findOne({
        where: {
          email: decoded.email
        }
      })
      if (!findData) {
        return response('mobile-api', req, res, false, 401, 'dataNotFound')
      }
      userData.id = findData.id
      userData.name = findData.name
      userData.email = findData.email
      userData.token = token
      userData.token_exp_time = decoded.exp

      if (userData) {
        return response('mobile-api', req, res, true, 200, 'tokenVerified', userData)
      } else {
        return response('mobile-api', req, res, false, 401, 'invalidToken')
      }
    }
  } catch (err) {
    return response('mobile-api', req, res, false, 422, 'tokenNotMatch')
  }
}

// Helper Functions
const checkValidation = (req, res) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return response('mobile-api', req, res, false, 406, errors.errors[0].msg, errors)
  }
}

module.exports.authController = {
  //   verifyToken,
  //   createTokenFromRefreshToken,
  loginUser,
  verifyToken
}
