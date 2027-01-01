
"use strict";

module.exports = {
  async up(queryInterface) {

    // 1. Validate new device requests.
    await queryInterface.sequelize.query(`
      CREATE TRIGGER trg_device_request_before_insert
      BEFORE INSERT ON device_requests
      FOR EACH ROW
      BEGIN
        IF NEW.model_id IS NULL AND NEW.device_id IS NULL THEN
          SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT =
            'Either model_id or device_id must be provided';
        END IF;
      END
    `);

    // 2. Validate updates to device requests.
    await queryInterface.sequelize.query(`
      CREATE TRIGGER trg_device_request_before_update
      BEFORE UPDATE ON device_requests
      FOR EACH ROW
      BEGIN
        IF NEW.model_id IS NULL AND NEW.device_id IS NULL THEN
          SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT =
            'Either model_id or device_id must be provided';
        END IF;
      END
    `);

    // 3. Remove redundant non-unique index.
    await queryInterface.removeIndex(
      "device_allocations",
      "idx_allocations_active_device"
    );
  },

  async down(queryInterface) {

    // Restore the non-unique index.
    await queryInterface.addIndex(
      "device_allocations",
      ["active_device_id"],
      {
        name: "idx_allocations_active_device"
      }
    );

    // Remove triggers.
    await queryInterface.sequelize.query(`
      DROP TRIGGER IF EXISTS trg_device_request_before_update
    `);

    await queryInterface.sequelize.query(`
      DROP TRIGGER IF EXISTS trg_device_request_before_insert
    `);
  }
};
