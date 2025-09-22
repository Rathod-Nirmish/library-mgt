const { DataTypes } = require('sequelize')
const cuid = require('cuid')
module.exports = (sequelize, Sequelize) => {
  const model = sequelize.define(
    'book_borrow',
    {
      id: {
        type: DataTypes.STRING,
        defaultValue: () => `bkb_${cuid()}`, // Add prefix here
        allowNull: false,
        unique: true,
        primaryKey: true
      },
      taken_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      return_at: {
        type: Sequelize.DATE,
        allowNull: true
      }
    },
    {
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      tableName: 'book_borrow'
    }
  )

  model.associate = models => {
    model.belongsTo(models.user, {
      foreignKey: 'user_id',
      as: 'user'
    })
    model.belongsTo(models.book, {
      foreignKey: 'book_id',
      as: 'book'
    })
  }

  return model
}
