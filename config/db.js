import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(
      "mongodb://ravitemp87_db_user:BB8mxQziPfNYnVdH@ac-jgqksvd-shard-00-00.wu94vwo.mongodb.net:27017,ac-jgqksvd-shard-00-01.wu94vwo.mongodb.net:27017,ac-jgqksvd-shard-00-02.wu94vwo.mongodb.net:27017/?ssl=true&replicaSet=atlas-141al1-shard-0&authSource=admin&appName=taskapp"
    );

    console.log("MongoDB Connected ✅");
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

export default connectDB;