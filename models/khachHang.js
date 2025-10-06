const mongoose = require('mongoose');

const intValidator = {
  validator: Number.isInteger,
  message: '{VALUE} must be an integer'
};

// Subschema cho từng ngày
const dayItemSchema = {
  value: { type: Number, default: 0, min: 0, validate: intValidator },
  active: { type: Boolean, default: true },
  date: { type: String, default: null } // 🆕 thêm ngày cụ thể (ISO yyyy-mm-dd)
};

const DAY_SCHEMA = {
  thu2: dayItemSchema,
  thu3: dayItemSchema,
  thu4: dayItemSchema,
  thu5: dayItemSchema,
  thu6: dayItemSchema,
  thu7: dayItemSchema,
  cN:  dayItemSchema
};

const khachHangSchema = new mongoose.Schema({
  tenKhachhang: { type: String, required: true, trim: true, index: true },
  ngayTrongTuan: DAY_SCHEMA,
  lastSavedWeek: {
    week: { type: Number },
    year: { type: Number }
  },
  active: { type: Boolean, default: true },
  note: { type: String },
}, {
  timestamps: true
});

// index
khachHangSchema.index({ active: 1, updatedAt: -1 });
khachHangSchema.index({ 'lastSavedWeek.week': 1, 'lastSavedWeek.year': 1 });
khachHangSchema.index({ tenKhachhang: 1 });

// tidy JSON
if (!khachHangSchema.options.toJSON) khachHangSchema.options.toJSON = {};
khachHangSchema.options.toJSON.transform = function(doc, ret) {
  ret.id = ret._id;
  delete ret._id;
  delete ret.__v;
  return ret;
};

module.exports = mongoose.model('khachHang', khachHangSchema);
