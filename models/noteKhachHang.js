const mongoose = require('mongoose');
const noteKhachHangSchema = new mongoose.Schema({
   khachHang: { type: mongoose.Schema.Types.ObjectId, ref: 'khachHang', required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date }
});
module.exports = mongoose.model('noteKhachHang', noteKhachHangSchema);
