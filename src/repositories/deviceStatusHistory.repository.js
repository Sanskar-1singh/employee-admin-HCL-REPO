const DeviceStatusHistory = require("../models/DeviceStatusHistory");

class DeviceStatusHistoryRepository {
  async create(data, transaction) {
    return await DeviceStatusHistory.create(data, { transaction });
  }

  async findByDeviceId(deviceId) {
    return await DeviceStatusHistory.findAll({
      where: { device_id: deviceId },
      order: [["changed_at", "DESC"]]
    });
  }
}

module.exports = new DeviceStatusHistoryRepository();