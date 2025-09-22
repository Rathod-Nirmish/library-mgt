const { Op } = require('sequelize')
const { validationResult } = require('express-validator')
const { response } = require('../../../constant')
const { pagination } = require('../../../utils')
const db = require('../../../models')
const { book: bookModel } = db

// add book
const addBook = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    const addData = await bookModel.create(req.body)
    if (!addData) {
      return response('admin-api', req, res, false, 422, 'bookNotAdded')
    }

    return response('admin-api', req, res, true, 201, 'bookAdded')
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'bookNotAdded', error)
  }
}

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

const checkValidation = (req, res) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return response('admin-api', req, res, false, 406, errors.errors[0].msg, errors)
  }
}

module.exports.bookController = {
  addBook,
  bookList
}
