/* eslint-disable indent */
const { languageFunc } = require('../i18n/i18n')
const messages = require('../i18n/locales/en.json')
const responseObj = async (
  api,
  req,
  res,
  status = false,
  statusCode = 500,
  languageMessage = messages.somethingWentWrong,
  data = {}
) => {
  // Log the response message dynamically
  const i18n = languageFunc(req.headers?.language || 'en')
  const message = i18n.__(languageMessage)

  // logger(api, loggerAData, req, i18e.__(languageMessage), status === true ? {} : data)
  if (data !== 'logger') {
    return res.status(statusCode).send({ status, statusCode, message, data: status === false ? {} : data })
  }
}

module.exports = responseObj
