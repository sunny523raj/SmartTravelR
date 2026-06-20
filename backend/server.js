const db = require("./db");
const express = require("express");
const cors = require("cors");
const PDFDocument =
require("pdfkit");
require("dotenv").config();

const app = express();
const {
GoogleGenerativeAI
} = require(
"@google/generative-ai"
);

app.use(cors());

app.use(express.json());


app.get("/", (req, res) => {
    res.send("Server Running");
});

app.listen(3000, () => {
    console.log("Server Started");
});




app.post("/register",(req,res)=>{

    const {
        username,
        email,
        password
    } = req.body;

    db.query(

        "INSERT INTO users(username,email,password) VALUES(?,?,?)",

        [
            username,
            email,
            password
        ],

        (err,result)=>{

            if(err){

                res.json({
                    success:false
                });

            }else{

                res.json({
                    success:true
                });

            }
        }
    );

});


app.post("/login",(req,res)=>{

    const {
        email,
        password
    } = req.body;

    db.query(

        "SELECT * FROM users WHERE email=? AND password=?",

        [
            email,
            password
        ],

        (err,result)=>{

            if(err){

                res.json({
                    success:false
                });

            }
            else if(result.length > 0){

                res.json({

                    success:true,

                    username:
                    result[0].username

                });

            }
            else{

                res.json({
                    success:false
                });

            }

        }

    );

});

app.post(
"/generate-itinerary",
async (req,res)=>{

    try{

        const {
            destination,
            budget,
            days,
            interests
        } = req.body;

        const genAI =
        new GoogleGenerativeAI(
            process.env.GEMINI_API_KEY
        );

        const model =
        genAI.getGenerativeModel({
            model:"gemini-2.5-flash"
        });

        const prompt =

`Create a detailed travel itinerary.

Destination:
${destination}

Budget:
${budget}

Days:
${days}

Interests:
${interests}

Give:

Day wise plan
Hotels
Food suggestions
Local attractions
Travel tips

Keep itinerary realistic.`;

        let result;

try{

    result =
    await model.generateContent(
    prompt
    );
    const text =
result.response.text();

res.json({

    itinerary:text

});

}
catch(error){

    console.log(error);

    res.json({

        error:true,

        itinerary:
        "Gemini is currently busy. Please try again in a few minutes."

    });

}

    }
    catch(error){

        console.log(error);

        res.json({
            error:true
        });

    }

});

app.post(
"/save-trip",
(req,res)=>{

    const {

        username,
        destination,
        itinerary

    } = req.body;

    db.query(

"INSERT INTO saved_trips(username,destination,itinerary) VALUES(?,?,?)",

[
    username,
    destination,
    itinerary
],

(err,result)=>{

    if(err){

        res.json({
            success:false
        });

    }
    else{

        res.json({
            success:true
        });

    }

});

});

app.get(
"/saved-trips/:username",

(req,res)=>{

    const username =
    req.params.username;

    db.query(

"SELECT * FROM saved_trips WHERE username=?",

[username],

(err,result)=>{

    res.json(result);

});

});

app.post(
"/favorite-trip",

(req,res)=>{

    const {

        username,
        tripId

    } = req.body;

    db.query(

    "INSERT INTO favorite_trips(username,trip_id) VALUES(?,?)",

    [

        username,
        tripId

    ],

    (err,result)=>{

        if(err){

            res.json({
                success:false
            });

        }
        else{

            res.json({
                success:true
            });

        }

    }

    );

});
app.get(
"/favorite-trips/:username",

(req,res)=>{

    const username =
    req.params.username;

    db.query(

`SELECT saved_trips.*
 FROM saved_trips
 JOIN favorite_trips
 ON saved_trips.id =
 favorite_trips.trip_id
 WHERE favorite_trips.username=?`,

[username],

(err,result)=>{

    res.json(result);

});

});

app.get(
"/export-pdf",

(req,res)=>{

    const itinerary =
    req.query.itinerary;

    const doc =
    new PDFDocument();

    res.setHeader(

    "Content-Type",

    "application/pdf"

    );

    res.setHeader(

    "Content-Disposition",

    "attachment; filename=Voyago-Itinerary.pdf"

    );

    doc.pipe(res);

    doc.fontSize(22);

    doc.text(
    "VOYAGO TRAVEL ITINERARY"
    );

    doc.moveDown();

    doc.fontSize(12);

    doc.text(
    itinerary
    );

    doc.end();

});