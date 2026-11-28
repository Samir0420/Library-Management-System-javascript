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
}

module.exports = LibrarySystem;