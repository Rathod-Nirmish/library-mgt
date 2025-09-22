const { userController: ac } = require('../../controllers/mobile/user/user')
const userAuth = require('../../middleware/user-auth.middleware')

module.exports = function (app, router) {
  router.post('/mobile/create-user', ac.createAccount)
  // router.get('/mobile/verify-token', ac.verifyToken)
  router.post('/mobile/get-refresh-token', ac.createTokenFromRefreshToken)
  router.post('/mobile/user-login', ac.loginUser)
  router.get('/mobile/user', userAuth(), ac.list)
  router.get('/mobile/user-view', userAuth(), ac.viewUser)

  app.use('/api', router)
}
