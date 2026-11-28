const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Allow the server to receive JSON request bodies
app.use(express.json());

// Serve the files inside the public folder
app.use(express.static(path.join(__dirname, "public")));

// Start the Express server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});