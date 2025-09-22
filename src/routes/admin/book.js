const { bookController: ac } = require('../../controllers/admin/book/book')
const userAuth = require('../../middleware/user-auth.middleware')

module.exports = function (app, router) {
  router.post('/books', userAuth(), ac.addBook)
  router.get('/books', userAuth(), ac.bookList)

  app.use('/api', router)
}
