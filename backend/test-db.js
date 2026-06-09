const mongoose = require('mongoose');

const uri = "mongodb+srv://amansingh92977_db_user:Himesh%4007@cluster0.f5ayqif.mongodb.net/library?retryWrites=true&w=majority";

console.log("Connecting to MongoDB Atlas...");
mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log("SUCCESS: Connected to MongoDB Atlas!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("ERROR: Failed to connect to MongoDB Atlas:", err.message);
    process.exit(1);
  });
