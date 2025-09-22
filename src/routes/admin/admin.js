const { adminController: ac } = require('../../controllers/admin/admin/admin')
// const userAuth = require('../../middleware/user-auth.middleware')

module.exports = function (app, router) {
  router.post('/create-admin', ac.createAccount)
  // router.get('/verify-token', ac.verifyToken)
  // router.post('/get-refresh-token', ac.createTokenFromRefreshToken)
  // router.post('/admin-login', ac.loginUser)
  // router.get('/admin', userAuth(), ac.list)
  // router.get('/admin-view', userAuth(), ac.viewUser)

  app.use('/api', router)
}
