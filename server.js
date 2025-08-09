const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let users = [];
const usersFile = "users.json";

// Load existing users (if file exists)
if (fs.existsSync(usersFile)) {
  users = JSON.parse(fs.readFileSync(usersFile));
}

// Routes

// Register (POST)
app.post("/register", (req, res) => {
  const { name, email, password } = req.body;
  const newUser = { name, email, password };

  users.push(newUser);
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

  res.send(`<p>✅ Registered successfully! <a href="/login.html">Login</a></p>`);
});

// Login (POST)
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    res.redirect("/index.html");
  } else {
    res.send(`<p>❌ Invalid email or password. <a href="/login.html">Try again</a></p>`);
  }
});

app.post("/submit-order", (req, res) => {
  const { name, phone, item } = req.body;
  const orderDetails = `\n======================
Name: ${name}
Phone: ${phone}
Item: ${item}
Date: ${new Date().toLocaleString()}
======================\n`;

  fs.appendFile("orders.txt", orderDetails, (err) => {
    if (err) return res.send("❌ Failed to save order.");
    res.send(`<h2>✅ Order placed!</h2><p>We'll contact you at: ${phone}</p><a href="/">← Back to menu</a>`);
  });
});

// Clear orders
app.get("/clear-orders", (req, res) => {
  fs.writeFileSync("orders.txt", "");
  res.send("🧹 Orders file has been cleared.");
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});