const { default: mogoose } = require('mongoose');
mogoose.set('strictQuery', false);

const dbConnect = async () => {
    try {
        const conn = await mogoose.connect(process.env.MONGODB_URI);
        if (conn.connection.readyState == 1) {
            console.log("MongoDB connected successfully");
        } else {
            console.log("MongoDB connection failed");
        }
    } catch (err) {
        console.log("Error in DB connection", err);

    }
}
module.exports = dbConnect;