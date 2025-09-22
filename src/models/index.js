const { dbConnection, Sequelize } = require('../db-connection')

const db = {}

db.Sequelize = Sequelize
db.sequelize = dbConnection

db.user = require('./user/user')(dbConnection, Sequelize)
db.book = require('./book/book')(dbConnection, Sequelize)

Object.keys(db).forEach(modelName => {
  if ('associate' in db[modelName]) {
    db[modelName].associate(db)
  }
})

module.exports = db
