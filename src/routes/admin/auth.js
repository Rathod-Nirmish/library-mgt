const { authController: ac } = require('../../controllers/admin/auth/auth')

module.exports = function (app, router) {
  router.post('/login', ac.loginUser)
  app.use('/api', router)
}
