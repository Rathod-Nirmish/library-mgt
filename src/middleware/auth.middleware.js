const jwt = require('jsonwebtoken')
const db = require('../models/index')

const { response } = require('../constant')
const message = require('../i18n/locales/en.json')

const adminModel = db.admin

const auth = () => {
  return async function (req, res, next) {
    try {
      const authHeader = req.headers.authorization

      const bearer = 'Bearer '
      if (!authHeader || !authHeader.startsWith(bearer)) {
        return response(res, false, 401, message.accessDenied)
      }
      const token = authHeader.replace(bearer, '')
      const secretKey = process.env.SECRET_JWT || 'secretAlwaysSecret'
      // Verify Token
      const decoded = jwt.verify(token, secretKey)
      if (decoded.email) {
        const usersDetails = await adminModel.findOne({ where: { email: decoded.email } })
        req.user = usersDetails

        return next()
      }
    } catch {
      return response(res, false, 401, message.invalidToken)
    }
  }
}

module.exports = auth
