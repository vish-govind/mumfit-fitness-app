const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  authUserId: { type: String, unique: true, sparse: true },
  username: { type: String, required: true, unique: true },
  firstName: String,
  lastName: String,
  email: String,
  phone: String,
  age: Number,
  bio: String
});

module.exports = mongoose.model('User', userSchema);
