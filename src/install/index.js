const db = require('../models/index')

// db.sequelize.sync({ force: false }).then(() => {
//   console.log('yes re-sync done!')
// })

// ==> Compares models and existing tables
// Applies only necessary ALTER TABLE changes
// Keeps your data
db.sequelize.sync({ alter: true }).then(() => {
  console.log('yes re-sync done! Tables updated to match models')
})
