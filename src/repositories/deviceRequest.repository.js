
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
      request.request_id,
      request.employee_id,

      request.model_id,
      request.device_id AS requested_device_id,

      request.request_reason,
      request.status AS request_status,
      request.manager_id,
      request.manager_comments,
      request.requested_at,
      request.decided_at,

      model.manufacturer,
      model.model_name,

      category.category_name,

      allocated_device.device_id AS allocated_device_id,
      allocated_device.serial_number AS allocated_serial_number,
      allocated_device.asset_tag AS allocated_asset_tag,

      allocation.allocation_id,
      allocation.status AS allocation_status,
      allocation.allocated_at,
      allocation.return_requested_at,
      allocation.returned_at

    FROM device_requests request

    LEFT JOIN device_models model
      ON model.model_id = request.model_id

    LEFT JOIN device_categories category
      ON category.category_id = model.category_id

    LEFT JOIN device_allocations allocation
      ON allocation.request_id = request.request_id

    LEFT JOIN devices allocated_device
      ON allocated_device.device_id = allocation.device_id

    WHERE request.employee_id = :employeeId

    ORDER BY request.requested_at DESC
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
