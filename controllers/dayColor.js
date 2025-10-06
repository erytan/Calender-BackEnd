const DayConfig = require("../models/dayColor");

// Tạo bản ghi mới cho một ngày
const createDayConfig = async (day) => {
  try {
    const newDayConfig = new DayConfig({ day, bgColor: "#F9F8F7" });
    await newDayConfig.save();
    return newDayConfig;
  } catch (err) {
    throw new Error("Lỗi khi tạo DayConfig: " + err.message);
  }
};

// Lấy cấu hình ngày
const getDayConfig = async (req, res) => {
  try {
    const { day } = req.params;
    let dayConfig = await DayConfig.findOne({ day });
    if (!dayConfig) {
      // Nếu chưa có config, tạo mới
      dayConfig = await createDayConfig(day);
    }
    res.status(200).json({ success: true, data: dayConfig });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Cập nhật cấu hình ngày
const updateDayConfig = async (req, res) => {
  try {
    const { day } = req.params;
    const { bgColor } = req.body;
    const dayConfig = await DayConfig.findOneAndUpdate(
      { day },
      { bgColor },
      { new: true, upsert: true } // Tạo mới nếu không tồn tại
    );
    res.status(200).json({ success: true, data: dayConfig });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getDayConfig,
  updateDayConfig,
  createDayConfig,
};