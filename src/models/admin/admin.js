const { DataTypes } = require('sequelize')
const cuid = require('cuid')
module.exports = (sequelize, Sequelize) => {
  const model = sequelize.define(
    'user',
    {
      id: {
        type: DataTypes.STRING,
        defaultValue: () => `usr_${cuid()}`, // Add prefix here
        allowNull: false,
        unique: true,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING(100),
        notNull: true,
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },
      password: {
        type: Sequelize.STRING(250),
        allowNull: true
      },
      role: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'user' // user, admin
      },
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      }
    },
    {
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      tableName: 'admin'
    }
  )

  // model.associate = models => {
  //   model.hasMany(models.tree, {
  //     foreignKey: 'admin_id',
  //     as: 'admin'
  //   })
  // }

  return model
}
