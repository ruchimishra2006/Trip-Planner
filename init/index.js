
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../Models/listing.js");
console.log(Listing.schema.obj.image);

const MONGO_URL = "mongodb://127.0.0.1:27017/projectfirst";

main()
.then(() => {
    console.log("connected to Db");
    initDB();
})
.catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await Listing.deleteMany({});
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
};
