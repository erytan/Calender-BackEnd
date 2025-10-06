const mongoose = require("mongoose");
const dayColorSchema = new mongoose.Schema({
    day:{
        type:String,
        required:true,
        unique:true
    },
    bgColor:{
        type: String,
        default:"#F9F8F7"
    },
});
module.exports = mongoose.model("dayColor",dayColorSchema);