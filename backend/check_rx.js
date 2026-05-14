const mongoose = require('mongoose');
const uri = "mongodb://pharmadmin:pharma1234@ac-zboiiur-shard-00-00.a4jmitd.mongodb.net:27017,ac-zboiiur-shard-00-01.a4jmitd.mongodb.net:27017,ac-zboiiur-shard-00-02.a4jmitd.mongodb.net:27017/nexus_pharmacy?ssl=true&replicaSet=atlas-pq8m5q-shard-0&authSource=admin&retryWrites=true&w=majority&appName=rahul";

async function run() {
  try {
    await mongoose.connect(uri);
    console.log("Connected");
    const rxes = await mongoose.connection.db.collection('prescriptions').find({}).sort({createdAt: -1}).limit(5).toArray();
    console.log(JSON.stringify(rxes, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.disconnect();
  }
}
run();
