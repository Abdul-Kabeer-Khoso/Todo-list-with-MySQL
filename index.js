const express = require('express');
const app = express();
const port = 8080;
app.use(express.static('public'));

const path = require('path');

const methodOverride = require('method-override');
app.use(methodOverride('_method'));

const {v4: uuidv4} = require('uuid');

const mysql = require('mysql2');

//Setuping ejs 
app.set("view engine", "ejs");
app.set("views", path.join(__dirname,"views"));

//parse data
app.use(express.urlencoded({extended: true}));
app.use(express.json());

//Creating SQL Connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'todo_list_app',
    password: 'admin123'
});

// Middleware to ignore favicon.ico requests
app.use((req, res, next) => {
    if (req.originalUrl === '/favicon.ico') {
        return res.status(204).json({ nope: true });
    }
    next();
});


//Show Tasks
app.get("/", (req, res)=>{
    let q = 'SELECT * FROM task';
    try{
        connection.query(q, (error, result)=>{
        if(error) throw error;
        res.render("viewTasks.ejs", {result});
    })
    }catch (err){
        res.send("There is something error");
    }
});


//Add Tasks
app.post("/", (req, res)=>{
    let {task} = req.body;
    let newTask = task;
    let newId = uuidv4();
    let q = `INSERT INTO task (id, task) VALUES (?, ?)`;
    try{
        connection.query(q, [newId, newTask] ,(err, result)=>{
            if(err) {
                res.send("There is something error in adding task");
            }
            else{
                res.redirect('/');
            }
        })
    }catch (err){
        res.send("There is something error in adding task")
    }
})


//delete task
app.delete("/:id", (req, res)=>{
    let {id} = req.params;
    let q= `DELETE task FROM task WHERE id=?`;
    try{
        connection.query(q,id,(err, result)=>{
            if(err) {
                console.log("There is something error in deleting task");
            }
            else{
                res.redirect("/");
            }
            
        });
    }catch(error){
        res.send("There is something error in deleting task");
    }
});


//Update task
app.get("/:id", (req, res)=>{
    let {id} = req.params;
    let q= "SELECT task FROM task WHERE id=?";
    try{
        connection.query(q, id, (err, result)=>{
            let task = result[0].task;
            if(err){
                res.send("There is something error in updating task");
            }
            else{
                    res.render('updateTask.ejs', {task, id});
            }
        })
    }catch(error){
        res.send("There is something error in updating task");
    }
})

app.patch("/:id", (req, res)=>{
    let {id} = req.params;
    let newTask = req.body.taskContent;
    let q= "UPDATE task SET task=? WHERE id=?";
    try{
        connection.query(q, [newTask, id], (err, result)=>{
            
            if(err){
                res.send("There is something error in updating task Value");
            }
            else{
                res.redirect("/");
            }
        })
    }catch(err){    
        res.send("There is something error in updating task Value");
    }
})


//complete Task
app.post('/complete/:id', (req, res)=>{
    let {id} = req.params;
    let q = 'SELECT completeTask FROM task WHERE id=?'
    try{
        connection.query(q,[id], (err, result)=>{
            if(err){
                res.send("There is something error in completing task");
            }
            else{

                let completedTask = result[0].completeTask;;
                let newCompletedTask = completedTask===0 ? 1: 0;
        
                    let q= 'UPDATE task SET completeTask=? WHERE id=?';
                    connection.query(q,[newCompletedTask, id], (err, result)=>{
                        if(err){
                            console.log(err);
                        }
                        else{
                            res.redirect('/');
                        }
                    })
                  

            }
        });
    } catch(err){
        res.send("There is something error in completing taks")
    }
});

//Creating a request that doesn't exist
app.get("*", (req, res)=>{
    res.send("Sorry This page in not avaiable");
});


app.listen(port, ()=>{
    console.log("App is listening on port "+port);
});