import mongoose from "mongoose";

const rateSchema = new mongoose.Schema({
  gold24k: { type: Number, required: true },
  gold22k: { type: Number, required: true },
  gold18k: { type: Number, required: true },
  silver: { type: Number, required: true },
  localMarginGold: { type: Number, default: 0 },
  localMarginSilver: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Rate", rateSchema);
