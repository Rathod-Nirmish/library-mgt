const { DataTypes } = require('sequelize')
const cuid = require('cuid')
module.exports = (sequelize, Sequelize) => {
  const model = sequelize.define(
    'soil_type',
    {
      id: {
        type: DataTypes.STRING,
        defaultValue: () => `sotp_${cuid()}`, // Add prefix here
        allowNull: false,
        unique: true,
        primaryKey: true
      },
      soil_type: {
        type: Sequelize.STRING(100),
        notNull: true,
        allowNull: false
      },
      short_description: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      long_description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      image: {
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
      tableName: 'soil_type'
    }
  )

  model.associate = models => {
    model.hasMany(models.soil_type_tree, {
      foreignKey: 'soil_type_id',
      as: 'soil_type_tree'
    })
  }

  return model
}
