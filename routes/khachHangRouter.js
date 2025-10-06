const router = require('express').Router();
const ctrls = require('../controllers/khachHang');

router.post('/create-khachhang',ctrls.createKhachHang);
router.get('/get-khachhang',ctrls.getKhachHang);
router.put('/:sid',ctrls.updateKhachHang);
module.exports = router;