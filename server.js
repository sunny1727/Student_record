const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const app = express();
app.use(bodyParser.json());
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Kumar@123",
    database: "student_db"
});
db.connect(err => {
    if (err) {
        console.error("Database connection failed:",err);
        process.exit(1);
    }
    console.log("Connected to MySql");
});
app.get("/students", (req,res) => {
    db.query("SELECT * FROM students" , (err, results) => {
        if (err) return res.status(500).json({error: err.message});
        res.json(results);
    });
});
app.post("/students", (req,res) => {
    const { name,email,age}= req.body;
    if (!name || !email){
        return res.status(400).json({error: "Name and Email are required"});
    }
    db.query(
        "INSERT INTO students (name,email,age) VALUES (?,?,?)",
        [name,email,age],
        (err,result) => {
            if (err) return res.status(500).json({error:err.message});
            res.status(201).json({message:"Student added", id: result.insertId});
        }
    );
});
app.put("/students/:id", (req,res) => {
    const {id} = req.params;
    const { name,age} = req.body;
    if (!name && !age){
        return res.status(400).json({ error: "Name or Age required to update"});
    }
    db.query(
        "UPDATE students SET name = IFNULL(?,name), age = IFNULL(?,age) WHERE id =?",
        [name,age,id],
        (err,result) => {
            if (err) return res.status(500).json({error: err.message});
            if (result.affectedRows === 0){
                return res.status(404).json({error: "Student not found"});
            }
            res.json({message:"Student updated"});
        }
    );
});
app.delete("/students/:id",(req,res)=>{
    const {id} = req.params;
    db.query("DELETE FROM students WHERE id =?",[id],(err,result) => {
        if (err) return res.status(500).json({ error: err.message});
        if (result.affectedRows === 0){
            return res.status(404).json({error: "Student not found"});
        }
        res.json({message: "Student deleted"});
    });
});
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});