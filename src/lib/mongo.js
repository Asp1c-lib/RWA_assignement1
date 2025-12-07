import {MongoClient} from 'mongodb';

//const uri = 'mongodb+srv://root:myPassword123@cluster0.lklxy5a.mongodb.net/?appName=Cluster0/?retryWrites=true&w=majority';
const uri = 'mongodb+srv://root:myPassword123@cluster0.lklxy5a.mongodb.net/?appName=Cluster0';

let cached = globalThis._mongoClientPromise; //use glob cache to keep connection

if (!cached){
  const client = new MongoClient(uri); //create new MongoClient instance
  cached = client.connect(); //connect returns a promise
  globalThis._mongoClientPromise = cached;
}

export default async function getDb(dbName = 'app'){ //default to 'app' database
  const client = await cached;
  return client.db(dbName); //return the requested database
}
