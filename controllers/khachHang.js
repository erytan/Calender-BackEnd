// ...existing code...
const mongoose = require('mongoose');
const dataKhachHang = require('../models/khachHang');
const asyncHandler = require('express-async-handler');

const DAY_KEYS = ['thu2','thu3','thu4','thu5','thu6','thu7','cN'];
const isValidNgayTrongTuan = (obj) => {
  if (!obj || typeof obj !== 'object') return true; // optional field
  for (const k of DAY_KEYS) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) {
      const v = obj[k];
      if (!Number.isInteger(v) || v < 0) return false;
    }
  }
  return true;
};
const createKhachHang = asyncHandler(async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({ success: false, message: "No data provided" });
        }
        const { tenKhachhang, ngayTrongTuan } = req.body;
        if (!tenKhachhang || typeof tenKhachhang !== 'string') {
            return res.status(400).json({ success: false, message: "Invalid tenKhachhang" });
        }
        const newKhachHang = new dataKhachHang({ tenKhachhang: tenKhachhang, ngayTrongTuan });
        await newKhachHang.save();
        return res.status(201).json({ success: true, data: newKhachHang });
    } catch (error) {
        console.error('createKhachHang error:', error);
        return res.status(500).json({ success: false, message: "Something went wrong" });
    }
});
const updateKhachHang = asyncHandler(async (req, res) => {
  try {
    const { sid } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sid)) {
      return res.status(400).json({ success: false, message: "Invalid id" });
    }

    // Xóa các field không được update
    delete req.body._id;
    delete req.body.createdAt;

    const updateData = {};

    // 1. Nếu có ngayTrongTuan trong body => flatten thành dot notation
    if (req.body.ngayTrongTuan) {
      for (const [dayKey, dayObj] of Object.entries(req.body.ngayTrongTuan)) {
        if (typeof dayObj === "object") {
          for (const [subKey, subVal] of Object.entries(dayObj)) {
            updateData[`ngayTrongTuan.${dayKey}.${subKey}`] = subVal;
          }
        } else {
          updateData[`ngayTrongTuan.${dayKey}`] = dayObj;
        }
      }
    }

    // 2. Thêm các field khác ngoài ngayTrongTuan
    for (const [key, value] of Object.entries(req.body)) {
      if (key !== "ngayTrongTuan") {
        updateData[key] = value;
      }
    }

    const updated = await dataKhachHang.findByIdAndUpdate(
      sid,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Khách hàng không tồn tại" });
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error("updateKhachHang error:", error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
});

const getKhachHang = asyncHandler(async (req, res) => {
    try{
        const respone = await dataKhachHang.find().lean();
        return res.status(200).json({ success: true, data: respone });
    }catch(error){
        console.error('getKhachHang error:', error);
        return res.status(500).json({ success: false, message: "Something went wrong" });
    }
})
module.exports = {
    createKhachHang,
    getKhachHang,
    updateKhachHang,
}