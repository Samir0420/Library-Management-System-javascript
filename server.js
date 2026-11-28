const express = require("express");
const path = require("path");
const LibrarySystem = require("./src/LibrarySystem");

const app = express();
const PORT = 3000;

//Create a single instance of the library system that will remember operations performed and the state we are in
const library = new LibrarySystem();

//Allow the server to receive JSON request bodies
app.use(express.json());

//Serve the files inside the public folder
app.use(express.static(path.join(__dirname, "public")));

//Send the result of a business-logic operation
//200 -> Success
//400 -> Bad Request
function sendResult(res, result) {
    return res.status(result.success ? 200 : 400).json(result);
}

//Verify that the authenticated user has the required role
function requireRole(role) {

    return (req, res, next) => {

        //Grab the current user in the library session
        const user = library.getCurrentUser();

        //If user is null -> Send 401
        //401 -> Indicates a authentication failure (username not provided or does not exist)
        if (user === null) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        //Check if the role of the user matches. If not send out a 403
        //403 -> Means the request was valid but refused action (Authentication failure similar to 401)
        if (user.role !== role) {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        next();
    };
}

//Below we are setting up the endpoint requests

//***** UC-01: User Login *****
//Authenticate a user
app.post("/api/login", (req, res) => {

    //Get username and password
    const { username, password } = req.body || {};

    //Login the user with username and password and store result
    const result = library.login(username, password);

    sendResult(res, result);
});

//Retrieve the current logged in user's session information
app.get("/api/session", (req, res) => {

    //Get current user in the session
    const user = library.getCurrentUser();

    //If user is a borower, check for notifications
    const notifications = user && user.role === "borrower" ? library.getHoldNotifications(user.username): [];

    res.json({
        success: true,
        user: user,
        operations: library.getAvailableOperations(),
        notifications: notifications
    });
});

//***** UC-02: Borrow Book *****

//Retrieve the borrowing catalog
app.get("/api/borrow/catalog", requireRole("borrower"), (req, res) => {

    const result = library.getBorrowingCatalog();

    sendResult(res, result);
});

//Borrow a book title
app.post("/api/borrow", requireRole("borrower"), (req, res) => {

    const { title } = req.body || {};

    const result = library.borrowBook(title);

    sendResult(res, result);
});

//Place a hold for a book title
app.post("/api/hold", requireRole("borrower"), (req, res) => {

    const { title } = req.body || {};

    const result = library.placeHold(title);

    sendResult(res, result);
});

//***** UC-03: Return Book *****

//Retrieve borrowed titles
app.get("/api/return/catalog", requireRole("borrower"), (req, res) => {

    const result = library.getReturnCatalog();

    sendResult(res, result);
});

//Return a book title
app.post("/api/return", requireRole("borrower"), (req, res) => {

    const { title } = req.body || {};

    const result = library.returnBook(title);

    sendResult(res, result);
});

//***** UC-04: Librarian Add Book *****
app.post("/api/librarian/books", requireRole("librarian"), (req, res) => {

    const { title, author, copyNumber } = req.body || {};

    const result = library.addBook(title, author, copyNumber);

    sendResult(res, result);
});

//***** UC-05: Librarian Remove Book *****

//Retrieve the removal catalog
app.get("/api/librarian/catalog", requireRole("librarian"), (req, res) => {

    const result = library.getRemovalCatalog();

    sendResult(res, result);
});


//Remove a physical copy
app.delete("/api/librarian/books", requireRole("librarian"), (req, res) => {

    const { title, copyNumber } = req.body || {};

    const result = library.removeBookCopy(title, copyNumber);

    sendResult(res, result);
});

//***** UC-06: User Logout *****
app.post("/api/logout", (req, res) => {

    const result = library.logout();

    sendResult(res, result);
});

//Restore the library to its initial state (Reset endpoint)
app.post("/api/reset", (req, res) => {

    library.reset();

    res.json({
        success: true,
        message: "Library system reset successfully."
    });
});

//Start the Express server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});