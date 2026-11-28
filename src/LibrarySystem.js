//Call the createInitialData function to initialize the library system with the original users and book titles
const { createInitialData } = require("./initialData");

//Create a LibrarySystem class
class LibrarySystem {
    
    constructor() {
        this.reset();
    }

    //Initialize or restore the library to its original state as mentioned in A3 specs
    reset() {
        const data = createInitialData();

        this.users = data.users;
        this.bookTitles = data.bookTitles;
        this.currentUser = null;
        this.borrowTransactions = [];
    }

    //Create a this function which will take in a username and password and attempt to authenticate user
    authenticateUser(username, password) {
        
        //Make sure the username and password match. If not return null
        return this.users.find(user => user.username === username && user.password === password) || null;
    }

    //Create a getter that returns the specific operations depending on who the user is (eg. If librarian -> Have different operations from Borrower)
    getAvailableOperations() {

        //If null -> No operations
        if (this.currentUser === null) {
            return [];
        }
        
        //If borrower -> Give borrower operations
        if (this.currentUser.role === "borrower") {
            return ["Borrow Book", "Return Book", "Log Out"];
        }

        //If librarian -> Give librarian operations
        if (this.currentUser.role === "librarian") {
            return ["Add Book", "Remove Book", "Log Out"];
        }

        //If none of the above -> Return empty
        return [];
    }

    //Create a getter which will find out if the passed in user is receiving a notification for a book becomign avaialble for the first person in queue
    getHoldNotifications(username) {

        const notifications = [];
        
        //Go through each book title from given title
        for (const bookTitle of this.bookTitles) {
            
            //Check if the status of copy is Available
            const availableCopy = bookTitle.copies.some(copy =>
                copy.status === "Available"
            );

            //Get the first person in queue waiting for that book
            const firstBorrower = bookTitle.holdQueue[0];
            
            //If matches with passed in user
            if (availableCopy && firstBorrower === username) {
                
                //Send a notification for this person that book is availabe for them
                notifications.push(
                    `Your held book, ${bookTitle.title}, is now available.`
                );
            }
        }

        return notifications;
    }

    //Create a login function that validates the username and password and then lets them into the library system 
    login(username, password) {

        //Check if there is already a logged in user
        if (this.currentUser !== null) {
            return {
                success: false,
                message: "A user is already logged in."
            };
        }

        //Check if we have a valid user by calling the authenticatedUser function
        const validUser = this.authenticateUser(username, password);

        //Reject invalid credentials
        if (validUser === null) {
            return {
                success: false,
                message: "Invalid username or password."
            };
        }

        //Establish the user session
        this.currentUser = validUser;

        //Check for available held books
        let notifications = [];

        //Check if borrower -> See if they have any notifications for them
        if (validUser.role === "borrower") {
            notifications = this.getHoldNotifications(validUser.username);
        }

        //Return a login successful message, update the role and provide the operations specific to the user
        return {
            success: true,
            message: "Login successful.",
            user: {
                username: validUser.username,
                role: validUser.role
            },
            operations: this.getAvailableOperations(),
            notifications: notifications
        };
    }

    //Create a getter that gets the information of the current logged in user
    getCurrentUser() {

        //Return null if no current user
        if (this.currentUser === null) {
            return null;
        }

        //Else return their username and role
        return {
            username: this.currentUser.username,
            role: this.currentUser.role
        };
    }

    //Find a book title by passing in the title to look for
    findBookTitle(title) {
        return this.bookTitles.find(book => book.title === title) || null;
    }

    //Create a getter to get an "Availble" copy for a given book title
    getAvailableCopy(bookTitle) {

        return bookTitle.copies.find(copy => copy.status === "Available") || null;
    }

    //Create a getter that returns the count of books borrowed by the current user
    getBorrowedBookCount(username) {

        //Create a variable to store the count
        let count = 0;
        
        //Look through each book title
        for (const bookTitle of this.bookTitles) {

            //Look through each copy of the book title
            for (const copy of bookTitle.copies) {
                
                //If the coopy is borrowed by the user -> Increase count
                if (copy.borrowedBy === username) {
                    count++;
                }
            }
        }

        //Return the final count
        return count;
    }

    //Create a getter that checks the passed in book title and whether it is available to the passed in user
    getAvailabilityForBorrower(bookTitle, username) {

        //No physical copies are available
        if (this.getAvailableCopy(bookTitle) === null) {
            return "Unavailable";
        }

        //No borrowers are waiting in the hold queue -> book is Available
        if (bookTitle.holdQueue.length === 0) {
            return "Available";
        }

        //Check if they are the first in queue for the book -> Then book is Available
        if (bookTitle.holdQueue[0] === username) {
            return "Available";
        }

        //Else book is Unavailable
        return "Unavailable";
    }

    //Create a function to check if a borrower is even elible to place a hold
    canPlaceHold(bookTitle, username) {

        //A hold cannot be placed if a physical copy is available
        if (this.getAvailableCopy(bookTitle) !== null) {
            return false;
        }

        //Cannot place hold if the user has already placed a hold and is in the queue
        if (bookTitle.holdQueue.includes(username)) {
            return false;
        }

        //Cannot place hold if the borrower already has that copy
        const alreadyBorrowed = bookTitle.copies.some(copy =>
            copy.borrowedBy === username
        );

        //Check of alreadyBorrowed is true (means has the book)
        if (alreadyBorrowed) {
            return false;
        }

        return true;
    }

    //Get the full collection of books for the borrower
    //Will be used for our front end
    getBorrowingCatalog() {

        //Check if the current user is a borrower -> If not let user know they have to be a borrower
        if (this.currentUser === null ||
            this.currentUser.role !== "borrower") {

            return {
                success: false,
                message: "Borrower authentication required."
            };
        }

        //Get username
        const username = this.currentUser.username;

        //Get full catalog with info also saying which is availabe for the borrower and if they can place a hold
        const books = this.bookTitles.map(bookTitle => ({

            title: bookTitle.title,

            author: bookTitle.author,

            availability: this.getAvailabilityForBorrower(
                bookTitle, username
            ),

            canPlaceHold: this.canPlaceHold(
                bookTitle, username
            ),

            heldForYou:
                bookTitle.holdQueue[0] === username &&
                this.getAvailableCopy(bookTitle) !== null

        }));

        return {
            success: true,
            borrowedCount: this.getBorrowedBookCount(username),
            books: books
        };
    }

    //Implent the full logic to borrow a book
    borrowBook(title) {

        //Validate the current user's role and make sure they are a borrower
        if (this.currentUser === null ||
            this.currentUser.role !== "borrower") {

            return {
                success: false,
                message: "Borrower authentication required."
            };
        }

        //Store the username and bookTitle
        const username = this.currentUser.username;
        const bookTitle = this.findBookTitle(title);

        //Validate the selected title and if it exists
        if (bookTitle === null) {
            return {
                success: false,
                message: "Book title not found."
            };
        }

        //Verify availability for this borrower
        if (this.getAvailabilityForBorrower(bookTitle, username)
            !== "Available") {

            return {
                success: false,
                message: "Book is unavailable.",
                canPlaceHold: this.canPlaceHold(bookTitle, username)
            };
        }

        //Verify the borrowing limit (Make sure they are not exceeding limit)
        if (this.getBorrowedBookCount(username) >= 3) {
            return {
                success: false,
                message: "Maximum borrowing limit of 3 books has been reached."
            };
        }

        //Select an available physical copy
        const availableCopy = this.getAvailableCopy(bookTitle);

        //Record the borrowing transaction
        this.borrowTransactions.push({
            username: username,
            title: bookTitle.title,
            copyNumber: availableCopy.copyNumber
        });

        //Update the physical copy status
        availableCopy.status = "Checked Out";
        availableCopy.borrowedBy = username;

        //Remove the borrower from the hold queue if necessary
        if (bookTitle.holdQueue[0] === username) {
            bookTitle.holdQueue.shift();
        }

        //return the final transaction message
        return {
            success: true,
            message: "Borrowing successful.",
            borrowedCount: this.getBorrowedBookCount(username)
        };
    }

    //Implement the full logic and checks for when a borrower wants to place a hold
    placeHold(title) {

        //Make sure the current user logged in is a Borrower
        if (this.currentUser === null ||
            this.currentUser.role !== "borrower") {

            return {
                success: false,
                message: "Borrower authentication required."
            };
        }

        //Get username and book title details
        const username = this.currentUser.username;
        const bookTitle = this.findBookTitle(title);

        //Check if book exists
        if (bookTitle === null) {
            return {
                success: false,
                message: "Book title not found."
            };
        }

        //Check if the borrower is already on hold
        if (bookTitle.holdQueue.includes(username)) {
            return {
                success: false,
                message: "You already have a hold on this title."
            };
        }

        //Create a variable to see if that book title has been borrowed by the borrower already
        const alreadyBorrowed = bookTitle.copies.some(copy =>
            copy.borrowedBy === username
        );

        //If borrowed already by user -> Let user know they have checked it out
        if (alreadyBorrowed) {
            return {
                success: false,
                message: "You already have this title checked out."
            };
        }

        //I fa book copy is available, then the user cannot place a hold
        if (!this.canPlaceHold(bookTitle, username)) {
            return {
                success: false,
                message: "A hold cannot be placed while a copy is available."
            };
        }

        //Add the borrower to the end of the queue
        bookTitle.holdQueue.push(username);

        //Give a confirmation that the book hold has been placed
        return {
            success: true,
            message: "Hold placed successfully."
        };
    }

    //Pass in a username and get all borrowed books by that user
    getBorrowedBooks(username) {

        const borrowedBooks = [];

        //Go through each book title
        for (const bookTitle of this.bookTitles) {

            //Go through each copy of the book title
            for (const copy of bookTitle.copies) {

                //If book is borrowed by user
                if (copy.borrowedBy === username) {

                    //Add book details to the borrowedBook list
                    borrowedBooks.push({
                        title: bookTitle.title,
                        author: bookTitle.author
                    });
                }
            }
        }

        return borrowedBooks;
    }

    //Get the catalog of all books that can be returned by the current borrower
    getReturnCatalog() {

        //Make sure the current user is a borrower
        if (this.currentUser === null ||
            this.currentUser.role !== "borrower") {

            return {
                success: false,
                message: "Borrower authentication required."
            };
        }

        //Get username and borrowedBooks by user details
        const username = this.currentUser.username;

        const borrowedBooks = this.getBorrowedBooks(username);

        //Return final status including if book returend, the count of borrowed books, list of books that can be returned and the message
        return {
            success: true,
            borrowedCount: this.getBorrowedBookCount(username),
            books: borrowedBooks,
            message: borrowedBooks.length === 0 ? "You currently have no books to return." : ""
        };
    }

    //Implement the full process of returning a book (Similar to when we borrow the book)
    returnBook(title) {

        //Check if current user is a borrower -> If not notify a borrower needs to be logged in
        if (this.currentUser === null ||
            this.currentUser.role !== "borrower") {

            return {
                success: false,
                message: "Borrower authentication required."
            };
        }

        //Get the username and book title details
        const username = this.currentUser.username;
        const bookTitle = this.findBookTitle(title);

        //Verify that the title exists
        if (bookTitle === null) {
            return {
                success: false,
                message: "Book title not found."
            };
        }

        //Locate the physical copy borrowed by the current user
        const borrowedCopy = bookTitle.copies.find(copy =>
            copy.borrowedBy === username
        );

        //Verify that the borrower actually has borrowed this title
        if (!borrowedCopy) {
            return {
                success: false,
                message: "You have not borrowed this title."
            };
        }

        //Update the physical copy
        borrowedCopy.status = "Available";
        borrowedCopy.borrowedBy = null;

        //Return confirmation and updated borrowing information
        return {
            success: true,
            message: "Return successful.",
            borrowedCount: this.getBorrowedBookCount(username),
            title: bookTitle.title,
            availability: this.getAvailabilityForBorrower(
                bookTitle, username
            )
        };
    }

    //Check whether a copy number is unique within a book title
    //This will be specific to A3 as we don't want the copies to just be unique across the entire collection. We want it to be unique within each book title
    isCopyNumberUnique(bookTitle, copyNumber) {

        return !bookTitle.copies.some(copy =>
            copy.copyNumber === copyNumber
        );
    }

    //Determine whether a title can receive another physical copy
    //Remember that the condition is that there should be no borrowers in queue for the book title
    canAddCopyToTitle(bookTitle) {

        return bookTitle.holdQueue.length === 0;
    }

    //Implement the full logic for adding a book to a book title
    //Pass in the information about the book
    addBook(title, author, copyNumber) {

        //This task can only be done by a librarian so make sure that the current user is a librarian
        if (this.currentUser === null ||
            this.currentUser.role !== "librarian") {

            return {
                success: false,
                message: "Librarian authentication required."
            };
        }

        //If the title and author are not given as string or is empty, then notify user to pass in correct information
        if (typeof title !== "string" ||
            typeof author !== "string" ||
            title.trim() === "" ||
            author.trim() === "") {

            return {
                success: false,
                message: "Title and author are required."
            };
        }

        title = title.trim();
        author = author.trim();

        //Convert and validate the copyNumber passed in
        const number = Number(copyNumber);

        //Check if the copy number is a valid number (Cannot be negative) or non valid
        if (!Number.isSafeInteger(number) || number <= 0) {

            return {
                success: false,
                message: "Copy number must be a positive integer."
            };
        }

        //Check whether the title already exists
        const bookTitle = this.findBookTitle(title);

        //Create the new physical copy
        const newCopy = {
            copyNumber: number,
            status: "Available",
            borrowedBy: null
        };

        //Case 1: The title already exists
        if (bookTitle !== null) {

            //Reject additions if there is an active hold queue
            if (!this.canAddCopyToTitle(bookTitle)) {
                return {
                    success: false,
                    message: "Cannot add a copy while the title has an active hold queue."
                };
            }

            //Prevent duplicate copy numbers within the title
            if (!this.isCopyNumberUnique(bookTitle, number)) {
                return {
                    success: false,
                    message: "Copy number already exists for this title."
                };
            }

            //Add another physical copy
            bookTitle.copies.push(newCopy);

        } 
        
        else {

            //Case 2: Create a new book title
            const newBookTitle = {
                title: title,
                author: author,
                copies: [newCopy],
                holdQueue: []
            };

            this.bookTitles.push(newBookTitle);
        }

        //Display the succesful message that a book was added
        return {
            success: true,
            message: "Book copy added successfully."
        };
    }

    //Get the catalog for all books that can be removed (Simialr to the one we did before)
    //This time librarians will have this information about each indvidual copy
    getRemovalCatalog() {

        //Validate the current user and make sure it is a librarian (Only a librarian can remove books)
        if (this.currentUser === null ||
            this.currentUser.role !== "librarian") {

            return {
                success: false,
                message: "Librarian authentication required."
            };
        }

        //Get all the book details
        const books = this.bookTitles.map(bookTitle => ({

            title: bookTitle.title,

            author: bookTitle.author,

            copies: bookTitle.copies.map(copy => ({
                copyNumber: copy.copyNumber,
                status: copy.status
            }))

        }));

        //Return the book catalog
        return {
            success: true,
            books: books
        };
    }

    // Allow an authenticated librarian to remove a physical copy of a book
    removeBookCopy(title, copyNumber) {

        //Validate that the current user exists and is a librarian 
        if (this.currentUser === null ||
            this.currentUser.role !== "librarian") {

            return {
                success: false,
                message: "Librarian authentication required."
            };
        }

        //Get the book title
        const bookTitle = this.findBookTitle(title);

        //Verify that the title exists
        if (bookTitle === null) {
            return {
                success: false,
                message: "Book title not found."
            };
        }

        //Convert the copy number into a number
        const number = Number(copyNumber);

        //Locate the specific copy of the book title
        const copyIndex = bookTitle.copies.findIndex(copy =>
            copy.copyNumber === number
        );

        //Verify that the copy exists
        if (copyIndex === -1) {
            return {
                success: false,
                message: "Book copy not found."
            };
        }

        //Store the selected copy
        const selectedCopy = bookTitle.copies[copyIndex];

        //A book cannot be removed if it has been checked out
        if (selectedCopy.status !== "Available") {
            return {
                success: false,
                message: "Cannot remove a checked-out book copy."
            };
        }

        //A book cannot be removed if there are people waiting in the hold queue
        if (bookTitle.holdQueue.length > 0) {
            return {
                success: false,
                message: "Cannot remove a book copy while the title has an active hold queue."
            };
        }

        //Remove the selected physical copy
        bookTitle.copies.splice(copyIndex, 1);

        //If there are no copies left after removal then remove the book title entirely 
        if (bookTitle.copies.length === 0) {

            this.bookTitles = this.bookTitles.filter(book =>
                book !== bookTitle
            );
        }

        //Return the message indicating a successful removal of the book
        return {
            success: true,
            message: "Removal successful.",
            remainingCopies: bookTitle.copies.length
        };
    }

    //Once the user is done with their session, they need a way to log out to end their session
    //Create the log out function to log user out
    logout() {

        //Verify that a user is currently logged in
        if (this.currentUser === null) {
            return {
                success: false,
                message: "No user is currently logged in."
            };
        }

        //Clear the current user session
        this.currentUser = null;

        //Send out a message indicating the logout was successful
        return {
            success: true,
            message: "Logout successful."
        };
    }
}

module.exports = LibrarySystem;