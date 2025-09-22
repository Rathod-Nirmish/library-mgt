require('dotenv').config()
// const mongoose = require('mongoose')
const Sequelize = require('sequelize')

let PG_DB_URI
if (process.env.NODE_ENV === 'test') {
  PG_DB_URI = process.env.PG_DB_URI_TEST
} else {
  PG_DB_URI = process.env.PG_DB_URI
}

const proConfig = {
  use_env_variable: PG_DB_URI,
  dialect: 'postgres',
  dialectOptions:
    process.env.NODE_ENV === 'production'
      ? {
          ssl: {
            require: false,
            rejectUnauthorized: false
          }
        }
      : {},
  logging: false
}
const dbConnection = new Sequelize(PG_DB_URI, proConfig)

module.exports = {
  Sequelize,
  dbConnection
}
