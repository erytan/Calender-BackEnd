const router = require('express').Router();
const ctrls = require('../controllers/noteKhachHang');

router.post('/:khachHangId/notes',ctrls.createNoteKhachHang);
router.get ('/:khachHangId',ctrls.getNoteKhachHang)
module.exports = router;