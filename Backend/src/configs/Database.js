const mongoose = require("mongoose");

const connectDB = async () => {
    await mongoose.connect(process.env.DB_LINK, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10
    });
};

module.exports = connectDB;