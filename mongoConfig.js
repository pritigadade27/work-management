const mongoose = require('mongoose');

const mongoconnect = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/test", {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log("MongoDB Connected");
    } catch (err) {
        console.log("Error:", err);
    }
};

module.exports = mongoconnect;