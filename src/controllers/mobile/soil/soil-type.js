const { Op } = require('sequelize')
const { validationResult } = require('express-validator')

const db = require('../../../models')
const { response } = require('../../../constant')

const { pagination } = require('../../../utils')

const { soil_type: soilTypeModel, soil_type_tree: soilTypeTreeMOdel } = db

// add soil type
const addSoilType = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    const addData = await soilTypeModel.create(req.body)
    if (!addData) {
      return response('mobile-api', req, res, false, 422, 'soilTypeNotAdded')
    }

    return response('mobile-api', req, res, true, 201, 'soilTypeAdded')
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'soilTypeNotAdded', error)
  }
}

const soilTypeList = async (req, res) => {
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
      [Op.or]: [
        { soil_type: { [Op.iLike]: `%${searchBy}%` } },
        { short_description: { [Op.iLike]: `%${searchBy}%` } },
        { long_description: { [Op.iLike]: `%${searchBy}%` } }
      ]
    }

    const result = await soilTypeModel.findAll({
      where: condition,
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('mobile-api', req, res, true, 202, 'soilTypeListNotFound', [])
    }

    // Pagination
    const totalRecords = result.length
    const final = result.slice(from - 1, to)

    const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('mobile-api', req, res, true, 200, 'soilTypeList', { data: final, payload })
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'soilTypeListNotFound', error)
  }
}

const soilTypeTreeList = async (req, res) => {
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
      [Op.or]: [{ name: { [Op.iLike]: `%${searchBy}%` } }]
    }

    if (req.query?.soil_type_id) {
      condition.soil_type_id = req.query.soil_type_id
    }

    const result = await soilTypeTreeMOdel.findAll({
      where: condition,
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('mobile-api', req, res, true, 202, 'treeListNotFound', [])
    }

    // Pagination
    const totalRecords = result.length
    const final = result.slice(from - 1, to)

    const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('mobile-api', req, res, true, 200, 'treeList', { data: final, payload })
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'treeListNotFound', error)
  }
}

const checkValidation = (req, res) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return response('mobile-api', req, res, false, 406, errors.errors[0].msg, errors)
  }
}

module.exports.soilTypeController = {
  addSoilType,
  soilTypeList,
  soilTypeTreeList
}
