const { Op } = require('sequelize')
const { validationResult } = require('express-validator')
const { response } = require('../../../constant')
const { pagination } = require('../../../utils')
const db = require('../../../models')
const { book: bookModel, book_borrow: bookBorrowModel, user: userModel } = db

// add book
const addBook = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation
    console.log('req.user', req.user)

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
    const validation = await checkValidation(req, res)
    if (validation) return validation

    req.body.user_id = req.user.id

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

    // const searchBy = req.query.search || ''

    const condition = {
      // [Op.or]: [{ title: { [Op.iLike]: `%${searchBy}%` } }]
    }

    // if (req.query?.author) {
    //   condition.author = req.query.author
    // }
    // if (req.query?.genre) {
    //   condition.genre = req.query.genre
    // }

    const result = await bookBorrowModel.findAll({
      where: condition,
      include: [
        { model: bookModel, as: 'book' },
        { model: userModel, as: 'user', attributes: { exclude: ['password'] } }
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

const checkValidation = (req, res) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return response('admin-api', req, res, false, 406, errors.errors[0].msg, errors)
  }
}

module.exports.bookController = {
  addBook,
  bookList,
  borrowBook,
  bookBorrowList
}
