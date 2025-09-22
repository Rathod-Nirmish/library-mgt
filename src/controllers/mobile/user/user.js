const { Op } = require('sequelize')
const { validationResult } = require('express-validator')
const ExcelJS = require('exceljs')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const db = require('../../../models')
const { response } = require('../../../constant')

const { pagination } = require('../../../utils')

const { user: userModel, tree: treeModel } = db
const badgesConfig = require('../../../json/badges.json')

const SECRET = process.env.SECRET_JWT || 'mysecret'
const REFRESH_SECRET = process.env.REFRESH_JWT || 'myrefreshsecret'

// user Add
const createAccount = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    // 1. Check if user already exists
    const existingUser = await userModel.findOne({ where: { email: req.body.email } })
    if (existingUser) {
      return response('mobile-api', req, res, false, 409, 'userAlreadyExists')
    }

    // 1. Hash password
    const hashedPassword = await bcrypt.hash(req.body.password, 10)

    // 3. Create tokens
    const token = jwt.sign({ email: req.body.email }, SECRET, { expiresIn: '24h' })
    const refreshToken = jwt.sign({ email: req.body.email }, REFRESH_SECRET, { expiresIn: '365d' })

    const tokenTime = jwt.verify(token, SECRET)
    const refreshTokenTime = jwt.verify(refreshToken, REFRESH_SECRET)

    // 4. Create user
    const addUser = await userModel.create({
      ...req.body,
      password: hashedPassword
    })

    if (!addUser) {
      return response('mobile-api', req, res, false, 422, 'userNotAdded')
    }

    return response('mobile-api', req, res, true, 201, 'accountCreateSuccess', {
      id: addUser.id,
      name: addUser.name,
      email: addUser.email,
      token,
      token_exp_time: tokenTime.exp,
      refresh_token: refreshToken,
      refresh_token_exp_time: refreshTokenTime.exp
    })
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'failToCreateAccount', error)
  }
}

// Verify User JWT and return user data
const verifyToken = async (req, res) => {
  const authHeader = req.headers.authorization

  const bearer = 'Bearer '
  if (!authHeader || !authHeader.startsWith(bearer)) {
    return response('mobile-api', req, res, false, 401, 'accessDenied')
  }
  const token = authHeader.replace(bearer, '')
  try {
    const decoded = jwt.verify(token, SECRET)

    const userData = {}
    if (!decoded) {
      return response('mobile-api', req, res, false, 401, 'invalidToken')
    } else {
      const findData = await userModel.findOne({
        where: {
          email: decoded.email
        }
      })
      if (!findData) {
        return response('mobile-api', req, res, false, 401, 'dataNotFound')
      }
      userData.id = findData.id
      userData.name = findData.name
      userData.email = findData.email
      userData.token = token
      userData.token_exp_time = decoded.exp

      if (userData) {
        return response('mobile-api', req, res, true, 200, 'tokenVerified', userData)
      } else {
        return response('mobile-api', req, res, false, 401, 'invalidToken')
      }
    }
  } catch (err) {
    return response('mobile-api', req, res, false, 422, 'tokenNotMatch')
  }
}

const createTokenFromRefreshToken = async (req, res) => {
  const decoded = jwt.verify(req.body.refresh_token, REFRESH_SECRET)
  console.log('decoded', decoded)

  const token = jwt.sign({ email: decoded.email }, SECRET, {
    expiresIn: '24h'
  })
  const refreshToken = jwt.sign({ email: req.body.email }, REFRESH_SECRET, { expiresIn: '365d' })

  const tokenTime = jwt.verify(token, SECRET)
  const refreshTokenTime = jwt.verify(refreshToken, REFRESH_SECRET)
  if (!refreshTokenTime) {
    return response('mobile-api', req, res, false, 401, 'invalidRefreshToken')
  }
  const userData = {}
  const findData = await userModel.findOne({
    email: decoded.email
  })
  if (!findData) {
    return response('mobile-api', req, res, false, 401, 'dataNotFound')
  }

  userData.id = findData.id
  userData.name = findData.name
  userData.email = findData.email
  userData.token = token
  userData.token_exp_time = tokenTime.exp
  userData.refresh_token = refreshToken
  userData.refresh_token_exp_time = refreshTokenTime.exp
  if (userData) {
    return response('mobile-api', req, res, true, 200, 'tokenVerified', userData)
  } else {
    return response('mobile-api', req, res, false, 401, 'invalidToken')
  }
}

const loginUser = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    const { email, password } = req.body

    // 1. Check if user exists
    const user = await userModel.findOne({ where: { email } })
    if (!user) {
      return response('mobile-api', req, res, true, 202, 'userNotFound')
    }

    // 2. Compare passwords
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return response('mobile-api', req, res, false, 401, 'incorrectPassword')
    }

    // 3. Generate tokens
    const token = jwt.sign({ email }, SECRET, { expiresIn: '24h' })
    const refreshToken = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: '365d' })

    const tokenTime = jwt.verify(token, SECRET)
    const refreshTokenTime = jwt.verify(refreshToken, REFRESH_SECRET)

    return response('mobile-api', req, res, true, 200, 'loginSuccess', {
      id: user.id,
      name: user.name,
      email: user.email,
      token,
      token_exp_time: tokenTime.exp,
      refresh_token: refreshToken,
      refresh_token_exp_time: refreshTokenTime.exp
    })
  } catch (error) {
    return response('mobile-api', req, res, false, 500, 'loginFailed', error)
  }
}

// List user
const list = async (req, res) => {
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
      [Op.or]: [{ name: { [Op.iLike]: `%${searchBy}%` } }, { email: { [Op.iLike]: `%${searchBy}%` } }]
    }

    const result = await userModel.findAll({
      where: condition,
      order: [['created_at', 'DESC']]
    })

    if (!result.length) {
      return response('mobile-api', req, res, true, 202, 'userListNotFound', [])
    }

    // Pagination
    const totalRecords = result.length
    const final = result.slice(from - 1, to)

    const payload = await pagination(totalRecords, itemsPerPage, page)

    return response('mobile-api', req, res, true, 200, 'userList', { data: final, payload })
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'userListNotFound', error)
  }
}

// view user
const viewUser = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    const findData = await userModel.findOne({ where: { id: req.user.id } })
    if (!findData) {
      return response('mobile-api', req, res, true, 202, 'userNotFound')
    }

    const treeCount = await treeModel.count({
      where: { user_id: req.user.id }
    })

    findData.dataValues.total_trees = treeCount

    return response('mobile-api', req, res, true, 200, 'userFound', findData)
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'userNotFound', error)
  }
}

// Export inquiries
const exportInquiries = async (req, res) => {
  try {
    const inquiries = await userModel.findAll({
      order: [['created_at', 'DESC']]
    })
    // const inquiries = await user.findAll()

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('Inquiries')

    // Define header row
    worksheet.columns = [
      { header: 'ID', key: 'u_id', width: 36 },
      { header: 'Full Name', key: 'full_name', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Mobile No', key: 'mobile_no', width: 20 },
      { header: 'Course', key: 'course', width: 20 },
      { header: 'Created At', key: 'created_at', width: 25 },
      { header: 'Updated At', key: 'updated_at', width: 25 }
    ]

    // Add data rows
    inquiries.forEach(user => {
      worksheet.addRow(user.dataValues)
    })

    // Set response headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', 'attachment; filename=inquiries.xlsx')

    // Write workbook to response stream
    await workbook.xlsx.write(res)
    res.end() // explicitly end the response

    // return response('mobile-api', req, res, true, 200, 'userList')
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'userListNotFound', error)
  }
}

// Function to determine badges based on total trees planted
const getBadges = totalTrees => {
  const earnedBadges = []

  for (const group of badgesConfig) {
    for (const badge of group.badges) {
      // If user’s totalTrees fits the badge range
      if (totalTrees >= badge.min && (badge.max === null || totalTrees <= badge.max)) {
        earnedBadges.push(badge.name)
      } else if (totalTrees >= badge.min && badge.max !== null && totalTrees > badge.max) {
        // If badge is from a lower range and user has already surpassed it
        earnedBadges.push(badge.name)
      }
    }
  }

  return earnedBadges
}

// add tree
const addTree = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    const addData = await treeModel.create(req.body)
    if (!addData) {
      return response('mobile-api', req, res, false, 422, 'treeNotAdded')
    }

    // Count user’s total planted trees
    const totalTrees = await treeModel.count({ where: { user_id: req.body.user_id } })

    // Get badges for this user
    const badges = getBadges(totalTrees)

    // Optionally store badges in user profile
    await userModel.update({ badges }, { where: { id: req.body.user_id } })

    return response('mobile-api', req, res, true, 201, 'treeAdded')
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'treeNotAdded', error)
  }
}

const updateTree = async (req, res) => {
  try {
    const validation = await checkValidation(req, res)
    if (validation) return validation

    const { id } = req.params // assuming you pass tree id in params

    const findData = await treeModel.findOne({ where: { id } })
    if (!findData) {
      return response('mobile-api', req, res, true, 202, 'treeNotFound')
    }

    const [updated] = await treeModel.update(req.body, {
      where: { id }
    })

    if (!updated) {
      return response('mobile-api', req, res, false, 422, 'treeNotUpdated')
    }

    return response('mobile-api', req, res, true, 200, 'treeUpdated')
  } catch (error) {
    return response('mobile-api', req, res, false, 422, 'treeNotUpdated', error)
  }
}

const userTreeList = async (req, res) => {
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
      [Op.or]: [{ tree_species: { [Op.iLike]: `%${searchBy}%` } }]
    }

    if (req.query?.user_id) {
      condition.user_id = req.query.user_id
    }

    const result = await treeModel.findAll({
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

// Helper Functions
const checkValidation = (req, res) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return response('mobile-api', req, res, false, 406, errors.errors[0].msg, errors)
  }
}

module.exports.userController = {
  createAccount,
  verifyToken,
  createTokenFromRefreshToken,
  loginUser,
  list,
  viewUser,
  exportInquiries,
  addTree,
  updateTree,
  userTreeList
}
