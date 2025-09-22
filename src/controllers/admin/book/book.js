const { Op } = require('sequelize')
const { response } = require('../../../constant')
const { pagination } = require('../../../utils')
const db = require('../../../models')
const { book: bookModel, book_borrow: bookBorrowModel, user: userModel } = db

// add book
const addBook = async (req, res) => {
  try {
    if (!req.body.title) {
      return response('admin-api', req, res, false, 406, 'titleRequired')
    }
    if (!req.body.author) {
      return response('admin-api', req, res, false, 406, 'authorRequired')
    }
    if (!req.body.genre) {
      return response('admin-api', req, res, false, 406, 'genreRequired')
    }
    if (req.body?.stock_count && req.body.stock_count < 0) {
      return response('admin-api', req, res, false, 406, 'stockCountInvalid')
    }

    if (req.user.role !== 'admin') {
      return response('admin-api', req, res, false, 401, 'accessDenied')
    }

    const addData = await bookModel.create(req.body)
    if (!addData) {
      return response('admin-api', req, res, false, 422, 'bookNotAdded')
    }

    return response('admin-api', req, res, true, 201, 'bookAdded')
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'bookNotAdded', error)
  }
}

// book list
const bookList = async (req, res) => {
  try {
    let page
    let itemsPerPage
    let from
    let to
    if (req.query.page && req.query.items_per_page) {
      page = parseInt(req.query.page || 1)
      itemsPerPage = parseInt(req.query?.items_per_page)
      from = (page - 1) * itemsPerPage + 1
      to = from + itemsPerPage - 1
    }

    const searchBy = req.query.search || ''

    const condition = {
      [Op.or]: [{ title: { [Op.iLike]: `%${searchBy}%` } }]
    }

    if (req.query?.author) {
      condition.author = req.query.author
    }
    if (req.query?.genre) {
      condition.genre = req.query.genre
    }

    const result = await bookModel.findAll({
      where: condition,
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('admin-api', req, res, true, 202, 'bookListNotFound', [])
    }

    // Pagination
    const totalRecords = result.length
    const final = result.slice(from - 1, to)

    const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('admin-api', req, res, true, 200, 'bookList', { data: final, payload })
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'bookListNotFound', error)
  }
}

// borrow book
const borrowBook = async (req, res) => {
  try {
    if (!req.body.book_id) {
      return response('admin-api', req, res, false, 406, 'bookIdRequired')
    }
    if (!req.body.user_id) {
      return response('admin-api', req, res, false, 406, 'userIdRequired')
    }

    const findBook = await bookModel.findOne({ where: { id: req.body.book_id } })
    if (!findBook) {
      return response('admin-api', req, res, false, 404, 'bookNotFound')
    }

    if (findBook.stock_count < 1) {
      return response('admin-api', req, res, false, 406, 'bookOutOfStock')
    }
    await bookModel.update({ stock_count: findBook.stock_count - 1 }, { where: { id: req.body.book_id } })

    const addData = await bookBorrowModel.create(req.body)
    if (!addData) {
      return response('admin-api', req, res, false, 422, 'bookNotBorrowed')
    }

    const io = req.app.get('io')

    if (!io) {
      console.error('Socket.io instance is not available')
    } else {
      io.emit('bookBorrowed', {
        book_id: req.body.book_id,
        user_id: req.body.user_id,
        borrow_id: addData.id
      })
    }

    return response('admin-api', req, res, true, 201, 'bookBorrowed')
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'bookNotBorrowed', error)
  }
}

// book borrow list
const bookBorrowList = async (req, res) => {
  try {
    let page
    let itemsPerPage
    let from
    let to
    if (req.query.page && req.query.items_per_page) {
      page = parseInt(req.query.page || 1)
      itemsPerPage = parseInt(req.query?.items_per_page)
      from = (page - 1) * itemsPerPage + 1
      to = from + itemsPerPage - 1
    }

    const userCondition = {}
    if (req.query?.user_name) {
      userCondition.name = { [Op.iLike]: `%${req.query.user_name}%` }
    }

    const bookCondition = {}
    if (req.query?.book_name) {
      bookCondition.title = { [Op.iLike]: `%${req.query.book_name}%` }
    }

    const result = await bookBorrowModel.findAll({
      include: [
        { model: bookModel, as: 'book', where: bookCondition },
        { model: userModel, as: 'user', where: userCondition, attributes: { exclude: ['password'] } }
      ],
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('admin-api', req, res, true, 202, 'bookBorrowListNotFound', [])
    }

    // Pagination
    const totalRecords = result.length
    const final = result.slice(from - 1, to)

    const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('admin-api', req, res, true, 200, 'bookBorrowList', { data: final, payload })
  } catch (error) {
    console.log('Error in bookBorrowList:', error)

    return response('admin-api', req, res, false, 422, 'bookBorrowListNotFound', error)
  }
}

const returnBook = async (req, res) => {
  try {
    if (!req.body.book_id) {
      return response('admin-api', req, res, false, 406, 'bookIdRequired')
    }
    if (!req.body.user_id) {
      return response('admin-api', req, res, false, 406, 'userIdRequired')
    }

    const bookBorrowed = await bookBorrowModel.findOne({
      where: { book_id: req.body.book_id, user_id: req.user.id, return_at: null },
      include: [{ model: bookModel, as: 'book' }]
    })
    if (!bookBorrowed) {
      return response('admin-api', req, res, false, 404, 'bookBorrowedDataNotFound', {})
    }

    await bookBorrowModel.update({ return_at: new Date() }, { where: { id: bookBorrowed.id } })

    // increase the stock count when a book is returned,
    await bookModel.update({ stock_count: bookBorrowed.book.stock_count + 1 }, { where: { id: bookBorrowed.book_id } })

    const io = req.app.get('io')

    if (!io) {
      console.error('Socket.io instance is not available')
    } else {
      io.emit('bookReturned', {
        book_id: req.body.book_id,
        user_id: req.body.user_id,
        borrow_id: bookBorrowed.id
      })
    }

    return response('admin-api', req, res, true, 200, 'bookReturnedSuccessfully')
  } catch (error) {
    console.error('Error fetching user:', error)

    return response('admin-api', req, res, false, 422, 'failToReturnBook', error)
  }
}

module.exports.bookController = {
  addBook,
  bookList,
  borrowBook,
  returnBook,
  bookBorrowList
}
