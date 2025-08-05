import fastifySession from "@fastify/session";
import ConnectMongoDBSession from "connect-mongodb-session";
import { Admin } from "../models/index.js";
export const PORT = process.env.PORT || 3000;
export const COOKIE_PASSWORD = process.env.COOKIE_PASSWORD;

const MongoDBStore = ConnectMongoDBSession(fastifySession);
export const sessionStore = new MongoDBStore({
  uri: process.env.MONGO_URI,
  collection: "session",
});

sessionStore.on("error", function (error) {
  console.log("Session Store Error", error);
});

export const authenticate = async (email, password) => {
  // if (email && password) {
  //   if (email === "admin" && password === "123") {
  //     return Promise.resolve({ email: email, password: password });
  //   } else {
  //     return null;
  //   }
  // }
  // UNCOMMIT THIS WHEN CREATED ADMIN MANUALLY

  if (email && password) {
    const user = await Admin.findOne({ email });
    if (!user) {
      return null;
    }
    if (user.password === password) {
      console.log("Admin login successful");
      return user;
    } else {
      return null;
    }
  }
};
