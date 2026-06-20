const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Sunny@2004",
    database: "tourism"
});

db.connect((err) => {

    if(err){

        console.log("Database Error:");
        console.log(err);

    }else{

        console.log("Database Connected");

    }

});

module.exports = db;