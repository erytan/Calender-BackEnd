// ...existing code...
const mongoose = require('mongoose');

const intValidator = {
  validator: Number.isInteger,
  message: '{VALUE} must be an integer'
};

const DAY_SCHEMA = {
  thu2: { type: Number, default: 0, min: 0, validate: intValidator },
  thu3: { type: Number, default: 0, min: 0, validate: intValidator },
  thu4: { type: Number, default: 0, min: 0, validate: intValidator },
  thu5: { type: Number, default: 0, min: 0, validate: intValidator },
  thu6: { type: Number, default: 0, min: 0, validate: intValidator },
  thu7: { type: Number, default: 0, min: 0, validate: intValidator },
  cN:  { type: Number, default: 0, min: 0, validate: intValidator },
};

const WEEK_DATE_SCHEMA = {
  thu2: { type: String }, // 'YYYY-MM-DD'
  thu3: { type: String },
  thu4: { type: String },
  thu5: { type: String },
  thu6: { type: String },
  thu7: { type: String },
  cN:  { type: String },
};

const lichTuanSchema = new mongoose.Schema({
  khachHang: { type: mongoose.Schema.Types.ObjectId, ref: 'khachHang', required: true },
  tuan: { type: Number, required: true },
  nam: { type: Number, required: true },
  // snapshot of counts before reset
  ngayTrongTuan: DAY_SCHEMA,
  // concrete ISO dates for the week => helps map thu2..cN to actual YYYY-MM-DD
  weekDates: WEEK_DATE_SCHEMA,
  // optional metadata for auditing
  snapshotAt: { type: Date, default: () => new Date() },
  timezone: { type: String } // e.g. 'Asia/Ho_Chi_Minh'
}, {
  timestamps: true // createdAt, updatedAt
});

// ensure one record per khachHang per tuan+nam
lichTuanSchema.index({ khachHang: 1, tuan: 1, nam: 1 }, { unique: true });

// useful queries: by week/year and by updatedAt
lichTuanSchema.index({ tuan: 1, nam: 1 });
lichTuanSchema.index({ updatedAt: -1 });

// tidy JSON output
if (!lichTuanSchema.options.toJSON) lichTuanSchema.options.toJSON = {};
lichTuanSchema.options.toJSON.transform = function(doc, ret) {
  ret.id = ret._id;
  delete ret._id;
  delete ret.__v;
  return ret;
};

module.exports = mongoose.model('lichTuan', lichTuanSchema);
// ...existing code...