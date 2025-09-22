const { bookController: ac } = require('../../controllers/admin/book/book')
const userAuth = require('../../middleware/user-auth.middleware')

module.exports = function (app, router) {
  router.post('/books', userAuth(), ac.addBook)
  router.get('/books', userAuth(), ac.bookList)
  router.post('/borrow', userAuth(), ac.borrowBook)
  router.get('/borrow-history', userAuth(), ac.bookBorrowList)
  router.post('/return', userAuth(), ac.returnBook)

  app.use('/api', router)
}
