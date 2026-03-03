import { DataTypes } from 'sequelize';

export function defineOrderItem(sequelize) {
  return sequelize.define(
    'OrderItem',
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4
      },
      order_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      product_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      title_snapshot: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      price_snapshot: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      qty: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1
        }
      }
    },
    {
      tableName: 'order_items',
      timestamps: false
    }
  );
}
