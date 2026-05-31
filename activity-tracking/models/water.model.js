const mongoose = require('mongoose');
const { Schema } = mongoose;

const waterSchema = new Schema(
  {
    authUserId: { type: String, required: true, index: true },
    username: { type: String, required: true, index: true },
    date: { type: Date, required: true, index: true },
    glasses: { type: Number, required: true, default: 0, min: 0, max: 8 },
  },
  { timestamps: true }
);

waterSchema.index({ authUserId: 1, date: 1 }, { unique: true });

const Water = mongoose.model('Water', waterSchema);
module.exports = Water;
