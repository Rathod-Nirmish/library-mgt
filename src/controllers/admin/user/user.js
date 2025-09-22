const { Op } = require('sequelize')
const { validationResult } = require('express-validator')
const cuid = require('cuid')
const bcrypt = require('bcryptjs')
const { response } = require('../../../constant')
const { pagination } = require('../../../utils')
const db = require('../../../models')
const { user: userModel, scan_log: scanLogModel } = db

// add user
const addUser = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    console.log('req.body', req.body)

    // Step 1: Check if user with same mobile or email already exists
    const orConditions = []

    if (req.body?.mobile_no) {
      orConditions.push({ mobile_no: req.body.mobile_no })
    }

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

const userList = async (req, res) => {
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

    const result = await userModel.findAll({
      where: condition,
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('admin-api', req, res, true, 202, 'userListNotFound', [])
    }

    // Pagination
    const totalRecords = result.length
    const final = result.slice(from - 1, to)

    const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('admin-api', req, res, true, 200, 'userList', { data: final, payload })
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'userListNotFound', error)
  }
}

const approverUserList = async (req, res) => {
  try {
    const searchBy = req.query.search || ''

    const condition = {
      [Op.or]: [{ name: { [Op.iLike]: `%${searchBy}%` } }]
    }

    const result = await userModel.findAll({
      where: condition,
      attributes: ['id', 'name'],
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('admin-api', req, res, true, 202, 'userListNotFound', [])
    }

    // Pagination
    // const totalRecords = result.length
    // const final = result.slice(from - 1, to)

    // const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('admin-api', req, res, true, 200, 'userList', { data: result })
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'userListNotFound', error)
  }
}

// my user requests
const userRequestList = async (req, res) => {
  try {
    console.log('userRequestList')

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
    console.log('req.user.id', req.user.id)

    condition.referrer_id = req.user.id

    const result = await userModel.findAll({
      where: condition,
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('admin-api', req, res, true, 202, 'userListNotFound', [])
    }

    // Pagination
    const totalRecords = result.length
    const final = result.slice(from - 1, to)

    const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('admin-api', req, res, true, 200, 'userList', { data: final, payload })
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'userListNotFound', error)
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
    console.error('Error fetching user:', error)

    return response('admin-api', req, res, false, 422, 'userViewFailed', error)
  }
}

const userScanView = async (req, res) => {
  try {
    const { id } = req.params
    console.log('id', id)

    if (!id) {
      return response('admin-api', req, res, false, 202, 'userIdRequired', {})
    }

    const user = await userModel.findOne({
      where: { qr_id: id }
    })

    if (!user) {
      return response('admin-api', req, res, false, 202, 'userNotFound', {})
    }

    await scanLogModel.create({ user_id: user.id })

    const findScanCount = await scanLogModel.count({ where: { user_id: user.id } })
    console.log('findScanCount', findScanCount)
    user.dataValues.scan_count = findScanCount ?? 0

    return response('admin-api', req, res, true, 200, 'userView', user)
  } catch (error) {
    console.error('Error fetching user:', error)

    return response('admin-api', req, res, false, 422, 'userViewFailed', error)
  }
}

const scanUser = async (req, res) => {
  try {
    const { code } = req.query
    console.log('scanUser code', code)

    if (!code) {
      return response('admin-api', req, res, false, 400, 'QR code is required')
    }

    // Find user by qr_code
    const user = await userModel.findOne({ where: { qr_code: code } })
    console.log('user', user)

    if (!user) {
      return response('admin-api', req, res, true, 202, 'Invalid or unknown QR code')
    }

    return response('admin-api', req, res, true, 200, 'QR code is valid', {
      id: user.u_id,
      name: user.full_name,
      email: user.email,
      mobile_no: user.mobile_no,
      course: user.course,
      qr_code: user.qr_code,
      created_at: user.created_at
    })
  } catch (error) {
    console.error('QR Scan API Error:', error)

    return response('admin-api', req, res, false, 422, 'Server error while scanning QR')
  }
}

const userApprovalStatus = async (req, res) => {
  try {
    const { id } = req.params

    if (!id) {
      return response('admin-api', req, res, true, 202, 'userIdRequired', {})
    }

    const user = await userModel.findOne({
      where: { id }
    })

    if (!user) {
      return response('admin-api', req, res, true, 202, 'userNotFound', {})
    }

    if (req.body.approval_status === 'approved' && user.approval_status !== 'approved' && !user.qr_code) {
      console.log('Generating QR code for user:')

      // Example: encode QR as a URL pointing to your API
      const qrId = `qr_${cuid()}`

      // Base URL of your backend (replace with your real domain)
      const qrCode = 'https://zv9r5cr1-1005.inc1.devtunnels.ms/scan/' + qrId
      req.body.qr_code = qrCode
      req.body.qr_id = qrId
    }

    const [updated] = await userModel.update(req.body, {
      where: { id }
    })

    if (!updated) {
      return response('admin-api', req, res, false, 422, 'userNotUpdated')
    }

    return response('admin-api', req, res, true, 200, 'userUpdated')
  } catch (error) {
    return response('admin-api', req, res, false, 422, 'userNotUpdated', error)
  }
}

const checkValidation = (req, res) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return response('admin-api', req, res, false, 406, errors.errors[0].msg, errors)
  }
}

module.exports.userController = {
  addUser,
  userList,
  scanUser,
  userView,
  userScanView,
  approverUserList,
  userApprovalStatus,
  userRequestList
}

// const express = require('express');
// const app = express();
// const http = require('http');
// const server = http.createServer(app);
// const { Server } = require('socket.io');
// const io = new Server(server);

// app.get('/', (req, res) => {
//   res.sendFile(__dirname + '/index.html'); // Serve your HTML file
// });

// io.on('connection', (socket) => {
//   console.log('A user connected');

//   socket.on('chat message', (msg) => {
//     io.emit('chat message', msg); // Broadcast message to all connected clients
//   });

//   socket.on('disconnect', () => {
//     console.log('User disconnected');
//   });
// });

// server.listen(3000, () => {
//   console.log('Listening on port 3000');
// });
