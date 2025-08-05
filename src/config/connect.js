import mongoose from "mongoose";

export const connectDB = async (uri) => {
  try {
    await mongoose.connect(uri);
    console.log("DB Connected Successfully ✅✅✅");
  } catch (error) {
    console.log("Database Connection Error", error);
  }
};
