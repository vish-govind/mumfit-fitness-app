const mongoose = require('mongoose');
const { Schema } = mongoose;

const waterSchema = new Schema(
  {
    username: { type: String, required: true },
    ml: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

const Water = mongoose.model('Water', waterSchema);
module.exports = Water;
