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

    console.log('req.body', req.body)

    const addData = await bookModel.create(req.body)
    if (!addData) {
      return response('admin-api', req, res, false, 422, 'bookNotAdded')
    }

    return response('admin-api', req, res, true, 201, 'bookAdded')
  } catch (error) {
    console.log('Error adding book:', error)

    return response('admin-api', req, res, false, 422, 'bookNotAdded', error)
  }
}

const checkValidation = (req, res) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return response('admin-api', req, res, false, 406, errors.errors[0].msg, errors)
  }
}

module.exports.bookController = {
  addBook
}
