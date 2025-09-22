const { userController: ac } = require('../../controllers/admin/user/user')
const userAuth = require('../../middleware/user-auth.middleware')

module.exports = function (app, router) {
  router.post('/create-user', ac.addUser)
  router.get('/user-view/:id', userAuth(), ac.userView)

  app.use('/api', router)
}
