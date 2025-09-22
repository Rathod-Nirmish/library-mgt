const { DataTypes } = require('sequelize')
const cuid = require('cuid')
module.exports = (sequelize, Sequelize) => {
  const model = sequelize.define(
    'book',
    {
      id: {
        type: DataTypes.STRING,
        defaultValue: () => `bok_${cuid()}`, // Add prefix here
        allowNull: false,
        unique: true,
        primaryKey: true
      },
      title: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      author: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      genre: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      stock_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      cover_image: {
        type: Sequelize.STRING(300),
        allowNull: true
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
      tableName: 'book'
    }
  )

  // model.associate = models => {
  //   model.hasMany(models.book, {
  //     foreignKey: 'user_id',
  //     as: 'user'
  //   })
  // model.belongsTo(models.user, {
  //   foreignKey: 'user_id',
  //   as: 'user'
  // })
  // }

  return model
}
