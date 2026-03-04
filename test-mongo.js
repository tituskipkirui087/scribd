const { MongoClient, ServerApiVersion } = require('mongodb');

const uri = 'mongodb+srv://tituskipkirui008:h27LpTkTVXkdnZkF@scribd.ghfjbat.mongodb.net/?appName=scribd';

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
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
