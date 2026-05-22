const express = require('express');
const app = express();
const cors = require('cors');
app.use(cors());
app.use(express.json());
const dotenv = require('dotenv');
dotenv.config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const PORT = process.env.PORT || 5000;;

const uri = process.env.MONGO_DB_URL;


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
async function run() {
  try {
    
    // await client.connect();

    const database = client.db("onlineBdTutors");
    const collection = database.collection("tutors");
    const collectionStudent = database.collection("student");

    // middleware 
    app.get('/tutors', async (req, res) => {
      const cursor = await collection.find({}).toArray();
      res.json(cursor);
    })




    app.get('/tutors/:id',
      
      (req, res, next) => {
      const header = req.headers.authorization
      if(header === "logged in"){
        next()
      } else {
        res.status(401).json({message: "Unauthorized"})
      }
    },
    
    async (req, res) => {

      try {

        const id = req.params.id;

        const query = { _id: new ObjectId(id) };

        const result = await collection.findOne(query);

        res.json(result);

      }
      catch (error) {
        console.log(error);
        res.status(500).send({ error: "Invalid ID" });
      }

    })



    app.post('/tutors', async (req, res) => {
      try {
        const tutorsData = req.body;
        console.log(" tutorsdata", tutorsData)
        const result = await collection.insertOne(tutorsData);
        res.json(result);
      }
      catch (error) {
        console.log(error);
        res.status(500).send({ error: "Invalid " });
      }

    })



    app.post('/booking', async (req, res) => {
      try {
        const studentData = req.body;
        console.log("data", studentData)
        const result = await collectionStudent.insertOne(studentData);
        console.log(result)
        res.json(result);
      }
      catch (error) {
        console.log(error);
        res.status(500).send({ error: "Invalid " });
      }

    })

    app.get('/booking', async (req, res) => {
      const cursor = await collectionStudent.find({}).toArray();
      res.json(cursor);
    })

    app.patch("/booking", async (req, res) => {
      const bookingData = req.body;
      const cursor = await collectionStudent.updateOne(bookingData);
      res.json(cursor);

    })






    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");


  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send("hello world")
})


app.listen(PORT, (req, res) => {
  console.log(`server is running on port ${PORT}`)
})