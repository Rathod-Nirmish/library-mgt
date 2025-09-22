const { DataTypes } = require('sequelize')
const cuid = require('cuid')
module.exports = (sequelize, Sequelize) => {
  const model = sequelize.define(
    'soil_type_tree',
    {
      id: {
        type: DataTypes.STRING,
        defaultValue: () => `stt_${cuid()}`, // Add prefix here
        allowNull: false,
        unique: true,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING(100),
        notNull: true,
        allowNull: false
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
      tableName: 'soil_type_tree'
    }
  )

  model.associate = models => {
    model.belongsTo(models.soil_type, {
      foreignKey: 'soil_type_id',
      as: 'soil_type'
    })
  }

  return model
}
