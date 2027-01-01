const sequelize = require("../config/database");
const { QueryTypes, Op } = require("sequelize");
const DeviceAllocation = require("../models/DeviceAllocation");

class DeviceAllocationRepository {

  // Create a new device allocation
  async create(data, transaction) {
    return await DeviceAllocation.create(data, {
      transaction
    });
  }

  // Find allocation by ID
  // Optional row lock for transaction safety
  async findById(allocationId, transaction = null, lock = false) {
    return await DeviceAllocation.findByPk(allocationId, {
      transaction,
      lock: lock && transaction
        ? transaction.LOCK.UPDATE
        : undefined
    });
  }

  // Find allocation associated with a request
  async findByRequestId(requestId, transaction = null) {
    return await DeviceAllocation.findOne({
      where: {
        request_id: requestId
      },
      transaction
    });
  }

  // Get all allocations belonging to an employee

async findByEmployeeId(employeeId) {
  return await sequelize.query(
    `
    SELECT
      da.allocation_id,
      da.request_id,
      da.employee_id,
      employee.employee_name AS employee_name,
      da.device_id,
      d.serial_number,
      d.asset_tag,
      dm.manufacturer,
      dm.model_name,
      dm.model_number,
      dc.category_name,
      da.allocated_by,
      admin.employee_name AS allocated_by_name,
      da.status,
      da.allocated_at,
      da.return_requested_at,
      da.returned_at,
      da.return_confirmed_by,
      manager.employee_name AS return_confirmed_by_name,
      da.allocation_notes,
      da.return_notes

    FROM device_allocations da

    INNER JOIN employees employee
      ON employee.employee_id = da.employee_id

    INNER JOIN devices d
      ON d.device_id = da.device_id

    INNER JOIN device_models dm
      ON dm.model_id = d.model_id

    INNER JOIN device_categories dc
      ON dc.category_id = dm.category_id

    INNER JOIN employees admin
      ON admin.employee_id = da.allocated_by

    LEFT JOIN employees manager
      ON manager.employee_id = da.return_confirmed_by

    WHERE da.employee_id = :employeeId

    ORDER BY da.allocated_at DESC
    `,
    {
      replacements: { employeeId },
      type: QueryTypes.SELECT
    }
  );
}


  // Get active and return-pending allocations
  async findActiveAllocations() {
    return await DeviceAllocation.findAll({
      where: {
        status: {
          [Op.in]: ["ACTIVE", "RETURN_PENDING"]
        }
      },
      order: [["allocated_at", "DESC"]]
    });
  }

  // Update allocation
  async update(allocationId, data, transaction) {
    const [updatedCount] = await DeviceAllocation.update(data, {
      where: {
        allocation_id: allocationId
      },
      transaction
    });

    return updatedCount;
  }


async findAllHistory() {
  return await sequelize.query(
    `
    SELECT
      da.allocation_id,
      da.request_id,
      da.employee_id,
      employee.employee_name AS employee_name,
      da.device_id,
      d.serial_number,
      d.asset_tag,
      dm.manufacturer,
      dm.model_name,
      dm.model_number,
      dc.category_name,
      da.allocated_by,
      admin.employee_name AS allocated_by_name,
      da.status,
      da.allocated_at,
      da.return_requested_at,
      da.returned_at,
      da.return_confirmed_by,
      manager.employee_name AS return_confirmed_by_name,
      da.allocation_notes,
      da.return_notes

    FROM device_allocations da

    INNER JOIN employees employee
      ON employee.employee_id = da.employee_id

    INNER JOIN devices d
      ON d.device_id = da.device_id

    INNER JOIN device_models dm
      ON dm.model_id = d.model_id

    INNER JOIN device_categories dc
      ON dc.category_id = dm.category_id

    INNER JOIN employees admin
      ON admin.employee_id = da.allocated_by

    LEFT JOIN employees manager
      ON manager.employee_id = da.return_confirmed_by

    ORDER BY da.allocated_at DESC
    `,
    {
      type: QueryTypes.SELECT
    }
  );
}


async findByEmployeeAndId(employeeId, allocationId, transaction = null, lock = false) {
  return await DeviceAllocation.findOne({
    where: {
      employee_id: employeeId,
      allocation_id: allocationId
    },
    transaction,
    lock: lock && transaction
      ? transaction.LOCK.UPDATE
      : undefined
  });
}


async findPendingReturnsByManager(managerId) {
  return await sequelize.query(
    `
    SELECT
      allocation.allocation_id,
      allocation.request_id,
      allocation.employee_id,
      employee.employee_name,
      employee.email AS employee_email,
      allocation.device_id,
      device.serial_number,
      device.asset_tag,
      model.manufacturer,
      model.model_name,
      allocation.status,
      allocation.return_requested_at,
      allocation.return_notes

    FROM device_allocations allocation

    INNER JOIN employees employee
      ON employee.employee_id = allocation.employee_id

    INNER JOIN devices device
      ON device.device_id = allocation.device_id

    INNER JOIN device_models model
      ON model.model_id = device.model_id

    WHERE employee.manager_id = :managerId
      AND allocation.status = 'RETURN_PENDING'

    ORDER BY allocation.return_requested_at ASC
    `,
    {
      replacements: { managerId },
      type: QueryTypes.SELECT
    }
  );
}

}

module.exports = new DeviceAllocationRepository();
