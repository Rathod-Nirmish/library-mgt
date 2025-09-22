const db = require('../models')
const userModel = db.user
const bcrypt = require('bcryptjs')

const addSeeder = async () => {
  const findUser = await userModel.findOne({
    where: {
      mobile_no: '1234567890'
    }
  })
  if (!findUser) {
    await userModel.create({
      name: 'John Doe',
      country_code: '+1',
      mobile_no: '1234567890',
      email: '',
      address: '123 Main St, Anytown, USA',
      qr_code: '',
      qr_id: 'QR123456',
      password: await bcrypt.hash('Abcd@1234', 10)
    })
  }

  console.log('Seeder completed.')

  return null
}

;(async () => {
  try {
    await addSeeder()
    process.exit(0) // Success
  } catch (err) {
    console.error('Seeder failed:', err)
    process.exit(1) // Failure
  }
})()
