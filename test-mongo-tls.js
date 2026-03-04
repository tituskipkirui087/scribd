const { MongoClient, ServerApiVersion } = require('mongodb');

// Try with proper TLS settings
const uri = 'mongodb://tituskipkirui008:h27LpTkTVXkdnZkF@ac-gbsxtmb-shard-00-00.ghfjbat.mongodb.net:27017,ac-gbsxtmb-shard-00-01.ghfjbat.mongodb.net:27017,ac-gbsxtmb-shard-00-02.ghfjbat.mongodb.net:27017/scribd?replicaSet=atlas-ac-gbsxtmb-shard-0&authSource=admin&retryWrites=true&w=majority';

console.log('Trying with proper TLS settings...');

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  tls: true,
  tlsAllowInvalidCertificates: true,
  connectTimeoutMS: 15000,
  serverSelectionTimeoutMS: 15000
});

async function run() {
  try {
    console.log('Connecting to MongoDB...');
    await client.connect();
    console.log('Connected successfully!');
    
    await client.db("admin").command({ ping: 1 });
    console.log('Ping successful! You connected to MongoDB!');
  } catch (err) {
    console.error('Connection error:', err.message);
  } finally {
    await client.close();
  }
}

run();
