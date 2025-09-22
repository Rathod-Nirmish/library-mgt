const jwt = require('jsonwebtoken')
const db = require('../models/index')

const { response } = require('../constant')
// const message = require('../i18n/locales/en.json')

const userModel = db.user

const userAuth = () => {
  return async function (req, res, next) {
    try {
      const authHeader = req.headers.authorization
      const bearer = 'Bearer '

      if (!authHeader || !authHeader.startsWith(bearer)) {
        return response('website-api', req, res, false, 401, 'accessDenied')
      }

      const token = authHeader.replace(bearer, '')
      const secretKey = process.env.SECRET_JWT || 'secretAlwaysSecret'

      // Verify Token
      const decoded = jwt.verify(token, secretKey)

      if (!decoded.email) {
        return response('website-api', req, res, false, 401, 'accessDenied')
      }

      const usersDetails = await userModel.findOne({ where: { email: decoded.email } })
      if (!usersDetails) {
        return response('website-api', req, res, false, 401, 'accessDenied')
      }

      req.user = usersDetails

      return next()
    } catch (error) {
      return response('website-api', req, res, false, 401, 'invalidToken', error)
    }
  }
}

module.exports = userAuth
