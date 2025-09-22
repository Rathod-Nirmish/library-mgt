const { DataTypes } = require('sequelize')
const cuid = require('cuid')
module.exports = (sequelize, Sequelize) => {
  const model = sequelize.define(
    'scan_log',
    {
      id: {
        type: DataTypes.STRING,
        defaultValue: () => `slog_${cuid()}`, // Add prefix here
        allowNull: false,
        unique: true,
        primaryKey: true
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
      tableName: 'scan_log'
    }
  )

  model.associate = models => {
    model.belongsTo(models.user, {
      foreignKey: 'user_id',
      as: 'user'
    })
  }

  return model
}
