require('dotenv').config()
const app = require('express')()
const express = require('express')
const fileUpload = require('express-fileupload')
const session = require('express-session')
const bodyParser = require('body-parser')
const fs = require('fs')
const cors = require('cors')
const path = require('path')

const cookieParser = require('cookie-parser')

const router = express.Router()
const PORT = process.env.PORT || 9454

// set api cors
app.use(cors())

// parse application/json
app.use(bodyParser.json())
// Its use for uploading images with specific limit
app.use(fileUpload())
app.use(
  bodyParser.urlencoded({
    limit: '50mb',
    extended: false,
    parameterLimit: 1000000
  })
)

app.use(cookieParser())

const aoSession = {
  secret: 'AO_',
  resave: true,
  saveUninitialized: false
}

// module.exports = io;
app.use(session(aoSession))
app.use('/public', express.static(path.join(__dirname, '/public')))

// app.use('/', authRouter)

app.get('/layouts', function (req, res) {
  res.render('view')
})
app.get('/', function (req, res) {
  res.send('Welcome to Node ')
})

// Routes
requireRoutes(path.join(__dirname, '/src/routes/admin'))
requireRoutes(path.join(__dirname, '/src/routes/mobile'))

app.get('*', (req, res) => {
  res.send('Not Found')
})

// Reusable function to require routes
function requireRoutes(dir) {
  fs.readdirSync(dir)
    .filter(file => file !== 'index.js' && file.endsWith('.js'))
    .forEach(file => require(path.join(dir, file))(app, router))
}

if (process.env.NODE_ENV !== 'test' && process.env.NODE_ENV !== 'development') {
  app.listen(PORT, '0.0.0.0', function () {
    console.log(`Server listening on http://0.0.0.0:${PORT}`)
  })
} else {
  app.listen(PORT, 'localhost', function () {
    console.log(`listening on port http://localhost:${PORT}`)
  })
}

module.exports.app = app
