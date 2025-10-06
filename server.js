const express = require('express'); 
require('dotenv').config();
const dbConnect = require('./config/dbconnect');
const initRoutes = require('./routes');
const cors = require('cors');
const path = require('path');

const app = express();
const port= process.env.PORT || 8080;
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors({
    origin: '*'
}));
dbConnect()
initRoutes(app)

app.listen(port, () => {
    console.log('Hehehe cố gắng lên ');
})