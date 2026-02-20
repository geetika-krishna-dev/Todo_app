const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();

// 1. Connect to your existing database
const dbPath = path.resolve(__dirname, 'todo.db');
const db = new sqlite3.Database(dbPath);

// 2. Tell Node how to handle data from your HTML form
app.use(express.urlencoded({ extended: true }));

// 3. ROUTE: When you visit http://localhost:3000
app.get('/', (req, res) => {
    // Get all tasks from the DB
    db.all("SELECT * FROM tasks", [], (err, rows) => {
        if (err) return res.send("Error: " + err.message);

        // Build the list items from the database rows
        let listItems = rows.map(row => `
            <li>
                <span class="${row.done === 1 ? 'done' : ''}">${row.task}</span>
            </li>
        `).join('');

        // Read the HTML file and inject the list items into it
        const fs = require('fs');
        let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
        
        // We replace a placeholder in the HTML with our real data
        html = html.replace('<ul id="task-list"></ul>', `<ul id="task-list">${listItems}</ul>`);
        
        res.send(html);
    });
});

// 4. ROUTE: When you click "Add" in the HTML
app.post('/add', (req, res) => {
    const newTask = req.body.userTask; // 'userTask' matches the 'name' in your HTML input
    db.run("INSERT INTO tasks (task) VALUES (?)", [newTask], (err) => {
        if (err) return console.log(err.message);
        res.redirect('/'); // Go back to the home page to see the update
    });
});

// 5. Start the server
app.listen(3000, () => {
    console.log("Server is alive at http://localhost:3000");
});