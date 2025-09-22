const { Op } = require('sequelize')
const bcrypt = require('bcryptjs')
const { response } = require('../../../constant')
const db = require('../../../models')
const { user: userModel } = db

// add user
const addUser = async (req, res) => {
  try {
    // Step 1: Check if user with same mobile or email already exists
    const orConditions = []

    if (req.body?.email) {
      orConditions.push({ email: req.body.email })
    }

    const existingUser = await userModel.findOne({
      where: {
        [Op.or]: orConditions
      }
    })
    console.log('existingUser', existingUser)

    if (existingUser) {
      return response('admin-api', req, res, false, 409, 'userAlreadyExists')
    }

    req.body.password = 'Abcd@1234'
    // 1. Hash password
    const hashedPassword = await bcrypt.hash(req.body.password, 10)

    const addData = await userModel.create({
      ...req.body,
      password: hashedPassword
    })
    if (!addData) {
      return response('admin-api', req, res, false, 422, 'userNotAdded')
    }

    return response('admin-api', req, res, true, 201, 'userAdded')
  } catch (error) {
    console.log('Error adding user:', error)

    return response('admin-api', req, res, false, 422, 'userNotAdded', error)
  }
}

const userView = async (req, res) => {
  try {
    const { id } = req.params
    console.log('id', id)

    if (!id) {
      return response('admin-api', req, res, true, 202, 'userIdRequired', {})
    }

    const user = await userModel.findOne({
      where: { id }
    })

    if (!user) {
      return response('admin-api', req, res, true, 202, 'userNotFound', {})
    }

    return response('admin-api', req, res, true, 200, 'userView', user)
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'userViewFailed', error)
  }
}

module.exports.userController = {
  addUser,
  userView
}
