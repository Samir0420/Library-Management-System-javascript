//Creates a function that returns the initial state of the library system (Keeping same content from Assignment 1/2)
function createInitialData() {

    //Initialize the five borrowers and two librarians
    const users = [
        //Borrowers
        { username: "Samir", password: "sam.123", role: "borrower" },
        { username: "Ben", password: "booklover23", role: "borrower" },
        { username: "Tim", password: "i_liketoRead47", role: "borrower" },
        { username: "Pam", password: "hardcoverLover", role: "borrower" },
        { username: "Mort", password: "ineedsome@coffee", role: "borrower" },

        //Librarians
        { username: "Ruth", password: "keep!quiet", role: "librarian" },
        { username: "Rachael", password: "bestLibrarianEver_", role: "librarian" }
    ];

    //Initialize the original 20 book titles
    const initialBooks = [
        ["A Game of Thrones (A Song of Ice and Fire, #1)", "George R.R. Martin", 1],
        ["The Secret History", "Donna Tartt", 2],
        ["The Picture of Dorian Gray", "Oscar Wilde", 3],
        ["1984", "George Orwell", 4],
        ["Dungeon Crawler Carl", "Matt Dinniman", 5],
        ["Piranesi", "Susanna Clarke", 6],
        ["Project Hail Mary", "Andy Weir", 7],
        ["The Seven Year Slip", "Ashley Poston", 8],
        ["Red Rising (Red Rising Saga, #1)", "Pierce Brown", 9],
        ["The Great Gatsby", "F. Scott Fitzgerald", 10],
        ["Funny Story", "Emily Henry", 11],
        ["The Silent Patient", "Alex Michaelides", 12],
        ["Gone Girl", "Gillian Flynn", 13],
        ["And Then There Were None", "Agatha Christie", 14],
        ["Recursion", "Blake Crouch", 15],
        ["The Hobbit", "J. R. R. Tolkien", 16],
        ["11/22/63", "Stephen King", 17],
        ["Verity", "Colleen Hoover", 18],
        ["Frankenstein", "Mary Shelly", 19],
        ["The Brothers Karamazov", "Fyodor Dostoevsky", 20]
    ];

    //Convert each initial book into a book title object containing the title, author, and an array of copies (with each copy having a copy number, status, and borrowedBy field)
    const bookTitles = initialBooks.map(([title, author, copyNumber]) => ({
        title: title,
        author: author,
        copies: [
            {
                copyNumber: copyNumber,
                status: "Available",
                borrowedBy: null
            }
        ],
        holdQueue: []
    }));

    return {
        users: users,
        bookTitles: bookTitles
    };
}

//Export the createInitialData function for use in other files
module.exports = { createInitialData };