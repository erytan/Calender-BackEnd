const mongoose = require('mongoose');
const dataNoteKhachHang = require('../models/noteKhachHang');
const dataKhachHang = require('../models/khachHang');
const asyncHandler = require('express-async-handler');

const createNoteKhachHang = asyncHandler(async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, error: "Missing input: Request body is required" });
    }

    const khachHangId = req.params.khachHangId;
    const { text } = req.body;

    if (!khachHangId || !mongoose.Types.ObjectId.isValid(khachHangId)) {
      return res.status(400).json({ success: false, error: "Invalid or missing khachHang id" });
    }
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, error: "Missing input: 'text' field is required" });
    }

    const kh = await dataKhachHang.findById(khachHangId).lean();
    if (!kh) {
      return res.status(404).json({ success: false, error: "KhachHang not found" });
    }

    // Kiểm tra xem khachHangId đã có note nào chưa
    const existingNote = await dataNoteKhachHang.findOne({ khachHang: khachHangId }).lean();

    if (existingNote) {
      // Nếu đã có note, cập nhật thay vì tạo mới
      const updatedNote = await dataNoteKhachHang.findOneAndUpdate(
        { khachHang: khachHangId },
        { text: text.trim(), updatedAt: Date.now() },
        { new: true, runValidators: true }
      );
      return res.status(200).json({ success: true, data: updatedNote });
    } else {
      // Nếu chưa có note, tạo mới
      const newNoteKhachHang = await dataNoteKhachHang.create({
        khachHang: khachHangId,
        text: text.trim()
      });
      return res.status(201).json({ success: true, data: newNoteKhachHang });
    }
  } catch (error) {
    console.error('createNoteKhachHang error:', error);
    return res.status(500).json({ success: false, error: "Something went wrong" });
  }
});

// Hàm updateNoteKhachHang có thể được giữ nguyên hoặc hợp nhất logic (tùy chọn)
const updateNoteKhachHang = asyncHandler(async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, error: "Missing input: Request body is required" });
    }

    const khachHangId = req.params.khachHangId;
    const { text, noteId } = req.body;

    if (!khachHangId || !mongoose.Types.ObjectId.isValid(khachHangId)) {
      return res.status(400).json({ success: false, error: "Invalid or missing khachHang id" });
    }

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, error: "Missing input: 'text' field is required" });
    }

    const kh = await dataKhachHang.findById(khachHangId).lean();
    if (!kh) {
      return res.status(404).json({ success: false, error: "KhachHang not found" });
    }

    const updatedNote = await dataNoteKhachHang.findOneAndUpdate(
      { khachHang: khachHangId, _id: noteId }, // Điều kiện: khớp khachHangId và noteId
      { text: text.trim(), updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!updatedNote) {
      return res.status(404).json({ success: false, error: "Note not found for this customer" });
    }

    return res.status(200).json({ success: true, data: updatedNote });
  } catch (error) {
    console.error('updateNoteKhachHang error:', error);
    return res.status(500).json({ success: false, error: "Something went wrong" });
  }
});

const getNoteKhachHang = asyncHandler(async(req,res)=>{
  try{
    const khachHangId = req.params.khachHangId;

    if(!khachHangId || !mongoose.Types.ObjectId.isValid(khachHangId)){
      return res.status(400).json({
        success:false,
        error:"Invalid or missing khách hàng ID"
      })
    }
    const kh = await dataKhachHang.findById(khachHangId).lean();
    if(!kh){
      return res.status(404).json({success:false,
        error:"KhachHang not found",
      })
      
    }
    const note = await dataNoteKhachHang.findOne({
      khachHang: khachHangId
    })
    .sort({updatedAt:-1})
    .lean();
    if(!note){
      return res.status(404).json({
        success:false,
        erorr: "No note found for this customer"
      })
    }
    return res.status(200).json({success:true,data:note});
  }catch(error){
    console.error('getNoteKhachHang:', error);
    return res.status(500).json({
      success:false,
      error:"Something went wrong"
    })
  }
})
module.exports = {
  createNoteKhachHang,
  updateNoteKhachHang,
  getNoteKhachHang,
};