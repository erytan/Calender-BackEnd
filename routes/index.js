const { notFound, errHandler } = require('../middlewares/errHandler')
const khachHang = require('./khachHangRouter');
const noteKhachHang = require('./noteKhachHang');
const dayColor = require('./dayColor')

const initRoutes = (app) => {
    app.use('/api/khachhang', khachHang);
    app.use('/api/noteKhachHang', noteKhachHang);
    app.use('/api/dayColor',dayColor)

    app.use(notFound)
    app.use(errHandler)
}
module.exports = initRoutes;