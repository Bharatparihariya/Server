import mongoose from "mongoose";

const counterScheme = new mongoose.Schema({
  name: { type: String, required: true },
  sequence_value: { type: Number, default: 0 },
});

export const Counter = mongoose.model("Counter", counterScheme);
