const { userController: ac } = require('../../controllers/admin/user/user')
const userAuth = require('../../middleware/user-auth.middleware')

module.exports = function (app, router) {
  router.post('/create-user', ac.addUser)
  // router.post('/admin-login', ac.loginUser)
  // router.get('/user-list', ac.userList)
  // router.get('/user-approvers-list', ac.approverUserList)
  // router.get('/user-request-list', userAuth(), ac.userRequestList)
  // router.get('/scan', ac.scanUser)
  router.get('/user-view/:id', userAuth(), ac.userView)
  // router.get('/scan-view/:id', ac.userScanView)
  // router.patch('/user-approval-status/:id', ac.userApprovalStatus)

  app.use('/api', router)
}
