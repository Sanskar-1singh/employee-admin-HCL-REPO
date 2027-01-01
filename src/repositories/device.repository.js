const Device = require("../models/Device");

class DeviceRepository {
  async create(data) {
    return await Device.create(data);
  }

  async findAll() {
    return await Device.findAll({
      order: [["device_id", "DESC"]]
    });
  }

async findById(deviceId, transaction = null) {
  return await Device.findByPk(deviceId, {
    transaction,
    lock: transaction
      ? transaction.LOCK.UPDATE
      : undefined
  });
}

  async findBySerialNumber(serialNumber) {
    return await Device.findOne({
      where: { serial_number: serialNumber }
    });
  }

  async findByAssetTag(assetTag) {
    if (!assetTag) return null;

    return await Device.findOne({
      where: { asset_tag: assetTag }
    });
  }

  async findByStatus(status) {
    return await Device.findAll({
      where: { status },
      order: [["device_id", "DESC"]]
    });
  }

  async update(deviceId, data) {
    const [updatedCount] = await Device.update(data, {
      where: { device_id: deviceId }
    });

    return updatedCount;
  }

  async delete(deviceId) {
    return await Device.destroy({
      where: { device_id: deviceId }
    });
  }


  async updateStatus(deviceId, status, transaction) {
  const [updatedCount] = await Device.update(
    { status },
    {
      where: { device_id: deviceId },
      transaction
    }
  );

  return updatedCount;
}
}

module.exports = new DeviceRepository();