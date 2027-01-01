
const DeviceRequest = require("../models/DeviceRequest");
const { QueryTypes } = require("sequelize");
const sequelize = require("../config/database");

class DeviceRequestRepository {
  async create(data, transaction = null) {
    return await DeviceRequest.create(data, { transaction });
  }

  async findById(requestId, transaction = null, lock = false) {
    return await DeviceRequest.findByPk(requestId, {
      transaction,
      lock: lock && transaction
        ? transaction.LOCK.UPDATE
        : undefined
    });
  }

  
async findByEmployeeId(employeeId) {
  return await sequelize.query(
    `
    SELECT
      dr.request_id,
      dr.employee_id,
      dr.manager_id,

      dr.model_id,
      dr.device_id,

      dr.request_reason,
      dr.status,
      dr.manager_comments,

      dr.requested_at,
      dr.decided_at,
      dr.created_at,
      dr.updated_at,

      dm.manufacturer,
      dm.model_name,
      dm.model_number,

      dc.category_name,

      d.serial_number,
      d.asset_tag,
      d.status AS device_status,

      manager.employee_name AS manager_name

    FROM device_requests dr

    LEFT JOIN device_models dm
      ON dm.model_id = dr.model_id

    LEFT JOIN device_categories dc
      ON dc.category_id = dm.category_id

    LEFT JOIN devices d
      ON d.device_id = dr.device_id

    LEFT JOIN employees manager
      ON manager.employee_id = dr.manager_id

    WHERE dr.employee_id = :employeeId

    ORDER BY dr.requested_at DESC
    `,
    {
      replacements: { employeeId },
      type: QueryTypes.SELECT
    }
  );
}


  async findByManagerId(managerId) {
    return await DeviceRequest.findAll({
      where: {
        manager_id: managerId,
        status: "PENDING"
      },
      order: [["requested_at", "ASC"]]
    });
  }

  async update(requestId, data, transaction = null) {
    const [updatedCount] = await DeviceRequest.update(data, {
      where: { request_id: requestId },
      transaction
    });

    return updatedCount;
  }


async findPendingByManager(managerId) {
  return await DeviceRequest.findAll({
    where: {
      manager_id: managerId,
      status: "PENDING"
    },
    order: [["requested_at", "ASC"]]
  });
}

}

module.exports = new DeviceRequestRepository();
