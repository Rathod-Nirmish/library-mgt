const { authController: ac } = require('../../controllers/admin/auth/auth')
// const userAuth = require('../../middleware/user-auth.middleware')

module.exports = function (app, router) {
  router.post('/login', ac.loginUser)
  router.get('/verify-token', ac.verifyToken)
  app.use('/api', router)
}
