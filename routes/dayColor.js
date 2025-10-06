const router = require('express').Router();
const ctrls = require('../controllers/dayColor');


router.get("/:day", ctrls.getDayConfig);
router.put("/:day", ctrls.updateDayConfig);
router.post("/", ctrls.createDayConfig);
module.exports = router;