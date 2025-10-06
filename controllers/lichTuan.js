// ...existing code...
const dataLichTuan = require('../models/lichTuan');
const dataKhachHang = require('../models/khachHang');
const asyncHandler = require('express-async-handler');

const DAY_KEYS = ['thu2','thu3','thu4','thu5','thu6','thu7','cN'];

const getISOWeek = (date = new Date()) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const year = d.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return { week, year };
};

const getDatesOfISOWeek = (week, year) => {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() === 0 ? 7 : jan4.getUTCDay();
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1) + (week - 1) * 7);
  const res = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setUTCDate(monday.getUTCDate() + i);
    res[DAY_KEYS[i]] = d.toISOString().slice(0, 10); // 'YYYY-MM-DD'
  }
  return res;
};

const normalizeNgayTrongTuan = (obj) => {
  const base = { thu2:0, thu3:0, thu4:0, thu5:0, thu6:0, thu7:0, cN:0 };
  if (!obj || typeof obj !== 'object') return base;
  for (const k of DAY_KEYS) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) base[k] = Number(obj[k]) || 0;
  }
  return base;
};

const resertWeekAndSaveLichTuan = async () => {
  try {
    const today = new Date();
    const { week: tuanHientai, year: nam } = getISOWeek(today);
    const weekDates = getDatesOfISOWeek(tuanHientai, nam);
    const zeroTemplate = normalizeNgayTrongTuan(null);

    // lấy tất cả khách hàng (chỉ cần _id và ngayTrongTuan)
    const khachHangs = await dataKhachHang.find({ active: { $ne: false } })
      .select('_id ngayTrongTuan')
      .lean();
    if (!khachHangs.length) return { inserted: 0, modified: 0 };

    const ids = khachHangs.map(k => k._id);

    // những kh đã có lich cho tuần này
    const existingKhIds = await dataLichTuan.find({
      khachHang: { $in: ids },
      tuan: tuanHientai,
      nam
    }).distinct('khachHang');

    const existingSet = new Set(existingKhIds.map(String));

    // build docs chỉ cho những kh chưa có lich
    const docsToInsert = [];
    for (const k of khachHangs) {
      if (existingSet.has(String(k._id))) continue;
      docsToInsert.push({
        khachHang: k._id,
        tuan: tuanHientai,
        nam,
        ngayTrongTuan: normalizeNgayTrongTuan(k.ngayTrongTuan),
        weekDates
      });
    }

    let insertedCount = 0;
    if (docsToInsert.length) {
      try {
        const inserted = await dataLichTuan.insertMany(docsToInsert, { ordered: false });
        insertedCount = Array.isArray(inserted) ? inserted.length : 0;
      } catch (err) {
        // duplicate key có thể xảy ra khi race condition; vẫn tiếp tục
        if (err.code && err.code !== 11000) throw err;
      }
    }

    // reset ngayTrongTuan cho tất cả khách hàng về 0 và cập nhật lastSavedWeek
    const updateResult = await dataKhachHang.updateMany(
      { _id: { $in: ids } },
      { $set: { ngayTrongTuan: zeroTemplate, lastSavedWeek: { week: tuanHientai, year: nam } } }
    );

    return { inserted: insertedCount, modified: updateResult.modifiedCount ?? updateResult.nModified ?? 0 };
  } catch (error) {
    console.error('resertWeekAndSaveLichTuan error:', error);
    throw error;
  }
};

const createLichTuan = asyncHandler(async (req, res) => {
  return res.status(501).json({ success: false, message: 'Not implemented' });
});

module.exports = {
  resertWeekAndSaveLichTuan,
  createLichTuan,
  getISOWeek: getISOWeek
};
// ...existing code...