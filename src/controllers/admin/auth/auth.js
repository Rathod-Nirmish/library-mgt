const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const db = require('../../../models')
const { response } = require('../../../constant')

const { user: userModel } = db

const SECRET = process.env.SECRET_JWT || 'mysecret'
const REFRESH_SECRET = process.env.REFRESH_JWT || 'myrefreshsecret'

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    // 1. Check if user exists
    const user = await userModel.findOne({ where: { email } })
    if (!user) {
      return response('admin-api', req, res, true, 202, 'userNotFound')
    }

    // 2. Compare passwords
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return response('admin-api', req, res, false, 401, 'incorrectPassword')
    }

    // 3. Generate tokens
    const token = jwt.sign({ email }, SECRET, { expiresIn: '24h' })
    const refreshToken = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: '365d' })

    const tokenTime = jwt.verify(token, SECRET)
    const refreshTokenTime = jwt.verify(refreshToken, REFRESH_SECRET)

    return response('admin-api', req, res, true, 200, 'loginSuccess', {
      id: user.id,
      name: user.name,
      email: user?.email,
      token,
      token_exp_time: tokenTime.exp,
      refresh_token: refreshToken,
      refresh_token_exp_time: refreshTokenTime.exp
    })
  } catch (error) {
    return response('admin-api', req, res, false, 500, 'loginFailed', error)
  }
}

module.exports.authController = {
  loginUser
}
