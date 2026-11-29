//Reusable login operation performed entirely through the UI
function login(username, password) {

    //Select element using CSS selectors (Grab details from index.html or style.css)
    //Get the username field and clear any initial inputs. Then type the username passed (Follow Lec 16)
    cy.get('[data-cy="login-username"]')
        .clear()
        .type(username);

    //Get the password field and clear any initial inputs. Then type the password passed (Follow Lec 16)
    cy.get('[data-cy="login-password"]')
        .clear()
        .type(password);

        //Get the login button field and click it
    cy.get('[data-cy="login-button"]').click();
}

describe("Library Management System acceptance tests", () => {

    //Use beforeEach and call our reset endpoint to resore to the original library state
    beforeEach(() => {
        //Restore the original library state before each scenario
        cy.request("POST", "/api/reset");

    });

    //DO CYPRESS TESTING FOR UC-01. FOLLOW LEC 16 ON HOW TO SET UP TESTS
    it("Scenario 1: UC-01 User Login", () => {

        //Open the library management system
        cy.visit("/");

        //Step 1: Login using incorrect credentials
        login("Samir", "wrongpassword");

        //Verify Step 1: Should see a visible error for invalid credentials
        cy.get('[data-cy="message"]')
            .should("be.visible")                                   //Assertion to see error message (visible and error message text matches)
            .and("have.text", "Invalid username or password.");

        //Verify Step 1: Make sure the user is still on the login page
        cy.get('[data-cy="login-page"]')
            .should("be.visible");

        //Step 2: Log in as Borrower1 with correct credentials this time
        login("Samir", "sam.123");

        //Verify Step 2: Successful authentication -> Shows borrower view
        cy.get('[data-cy="dashboard"]')
            .should("be.visible");

        //Verify Step 2: Check if all 3 operations for Borrower are available
        cy.get('[data-cy="borrow-book"]')
            .should("be.visible");
        cy.get('[data-cy="return-book"]')
            .should("be.visible");
        cy.get('[data-cy="logout"]')
            .should("be.visible");

        //Verify Step 2: Make sure no notifications exist (No one should be in queue)
        cy.get('[data-cy="notification"]')
            .should("not.exist");

        //Verify Step 2: Log out then make sure the login page shows again
        cy.get('[data-cy="logout"]').click();

        cy.get('[data-cy="login-page"]')
            .should("be.visible");

        //Step 3: Log in as Librarian1 with correct credentials
        login("Ruth", "keep!quiet");

        //Verify Step 3: Validate that the librarian operations are visible
        cy.get('[data-cy="add-book"]')
            .should("be.visible");
        cy.get('[data-cy="remove-book"]')
            .should("be.visible");
        cy.get('[data-cy="logout"]')
            .should("be.visible");

        //Verify Step 3: Log out then make sure the login page shows again
        cy.get('[data-cy="logout"]').click();

        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 4: Borrower1 logs in again and borrows The Great Gatsby
        login("Samir", "sam.123");

        //Click the borrow book operaition -> Click Borrow for The Great Gatsby
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="borrow-the-great-gatsby"]').click();

        //Verify Step 4: A visible confirmation indicates that borrowing was successful
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Borrowing successful.");

        //Verify Step 4: The status of The Great Gatsy should show unavailable
        cy.get('[data-cy="status-the-great-gatsby"]')
            .should("have.text", "Unavailable");

        //Verify Step 4: Borrower1 successfully logs out and home page is shown again
        cy.get('[data-cy="logout"]').click();

        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 5: Borrower2 logs in and places a hold on The Great Gatsby
        login("Ben", "booklover23");

        //Click borrow book option -> Place hold on the book
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="hold-the-great-gatsby"]').click();

        //Verify Step 5: A visible confirmation shows that the hold was placed and the text matches
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Verify Step 5: Borrower2 successfully logs out
        cy.get('[data-cy="logout"]').click();

        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 6: Borrower1 returns The Great Gatsby
        login("Samir", "sam.123");

        //Clickt the return book option -> Return The Great Gatsby
        cy.get('[data-cy="return-book"]').click();
        cy.get('[data-cy="return-the-great-gatsby"]').click();

        //Verify Step 6: A visible confirmation indicates that the return was successful
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Return successful.");

        //Verify Step 6: Borrower1 successfully logs out after returning the title and login page is visible again
        cy.get('[data-cy="logout"]').click();

        cy.get('[data-cy="login-page"]')
            .should("be.visible");

        //Step 7: Borrower2 logs in and gets a hold notification for the book 
        login("Ben", "booklover23");

        //Verify Step 7: Borrower2 receives a visible notification identifying The Great Gatsby as available
        cy.get('[data-cy="notification"]')
            .should("be.visible")
            .and("have.text", "Your held book, The Great Gatsby, is now available.");

        //Verify Step 7: Borrower2 successfully logs out and login page shows
        cy.get('[data-cy="logout"]').click();

        cy.get('[data-cy="login-page"]')
            .should("be.visible");
    });

    //DO CYPRESS TESTING FOR UC-02. FOLLOW LEC 16 AND HOW TO SET UP TESTS
    it("Scenario 2: UC-02 Borrow Book", () => {

        cy.visit("/");

        //Step 1: Borrower2 logs in and borrows Title D (1984)
        login("Ben", "booklover23");

        //Click the borrow book button -> Click Borrow for the book 1984
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="borrow-1984"]').click();

        //Verify Step 1: Borrower2 successfully borrows Title D and checks message shows
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Borrowing successful.");

        //Borrower logs out and login page becomes visible
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 2: Borrower1 logs in -> Clicks borrow book and sees the list of books available
        login("Samir", "sam.123");
        cy.get('[data-cy="borrow-book"]').click();

        //Borrower1 initially has zero borrowed books -> Verify the count is visible and shows that 0 books are borrowed by matching the text
        cy.get('[data-cy="borrowed-count"]')
            .should("be.visible")
            .and("have.text", "Borrowed books: 0 / 3");

        //The Great Gatsby appears is in the list
        cy.get('[data-cy="title-the-great-gatsby"]')
            .should("be.visible")
            .and("have.text", "The Great Gatsby");

        //The author name is also visible and displayed next to the book
        cy.get('[data-cy="author-the-great-gatsby"]')
            .should("be.visible")
            .and("have.text", "F. Scott Fitzgerald");

        //The Great Gatsby is available to Borrower1 -> Check the status field and make sure it says Available
        cy.get('[data-cy="status-the-great-gatsby"]')
            .should("have.text", "Available");

        //Title D is unavailable because Borrower2 borrowed it
        cy.get('[data-cy="status-1984"]')
            .should("have.text", "Unavailable");


        //Step 3: Borrower1 borrows three titles -> The Great Gatsby, The Hobbit, Title C
        //The Great Gatsby becomes unavailable after borrowing
        cy.get('[data-cy="borrow-the-great-gatsby"]').click();
        cy.get('[data-cy="status-the-great-gatsby"]')
            .should("have.text", "Unavailable");

        //The Hobbit becomes unavailable after borrowing
        cy.get('[data-cy="borrow-the-hobbit"]').click();
        cy.get('[data-cy="status-the-hobbit"]')
            .should("have.text", "Unavailable");

        //Title C (The Picture of Dorian Gray) becomes unavailable after borrowing
        cy.get('[data-cy="borrow-the-picture-of-dorian-gray"]').click();
        cy.get('[data-cy="status-the-picture-of-dorian-gray"]')
            .should("have.text", "Unavailable");

        //Borrower1 borrow count field should now be 3. Make sure the text matches 
        cy.get('[data-cy="borrowed-count"]')
            .should("have.text", "Borrowed books: 3 / 3");


        //Step 4: Borrower1 attempts to borrow Title E (Dungeon Crawler Carl)
        //Verify that Title E is available before the borrowing attempt
        cy.get('[data-cy="status-dungeon-crawler-carl"]')
            .should("have.text", "Available");
        cy.get('[data-cy="borrow-dungeon-crawler-carl"]').click();

        //The system rejects the fourth borrowing attempt and displays a message
        //Make sure the error message text matches
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text","Maximum borrowing limit of 3 books has been reached.");

        //Make sure the borrowed book count is still at three
        cy.get('[data-cy="borrowed-count"]')
            .should("have.text", "Borrowed books: 3 / 3");

        //Title E remains available because borrowing failed.
        cy.get('[data-cy="status-dungeon-crawler-carl"]')
            .should("have.text", "Available");


        //Step 5: Borrower1 places a hold on Title D
        cy.get('[data-cy="hold-1984"]').click();

        //A borrower at the borrowing limit can still successfully place a hold. Make sure hold message matches
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Verify that placing a hold does not increase the borrowed count
        cy.get('[data-cy="borrowed-count"]')
            .should("have.text", "Borrowed books: 3 / 3");

        //Borrower1 successfully logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 6: Borrower3 logs in
        login("Tim", "i_liketoRead47");

        //Borrower3 can see The Great Gatsby is unavailble 
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="status-the-great-gatsby"]')
            .should("have.text", "Unavailable");

        //Borrowe3 places a hold for the book -> Make sure hold is placed and the message matches as what we expect to see
        cy.get('[data-cy="hold-the-great-gatsby"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Borrower3 logs out after placing the hold and sees the login page
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");
    });

    //DO CYPRESS TESTING FOR UC-03. FOLLOW LEC 16 ON HOW TO SET UP TESTS
    it("Scenario 3: UC-03 Return Book", () => {

        cy.visit("/");


        //Step 1: Borrower1 attempts to return a book when no books have been borrowed
        login("Samir", "sam.123");

        //Click return boon -> Check that the message is visible and the text matches
        cy.get('[data-cy="return-book"]').click();
        cy.get('[data-cy="no-borrowed-books"]')
            .should("be.visible")
            .and("have.text", "You currently have no books to return.");

        //Confirm that Borrower1 initially has zero borrowed books
        cy.get('[data-cy="borrowed-count"]')
            .should("have.text", "Borrowed books: 0 / 3");


        //Step 2: Borrower1 borrows The Hobbit and Title C (The Picture of Dorian Gray)
        cy.get('[data-cy="borrow-book"]').click();

        //Borrow the hobbit -> Confirm it becomes Unavailble
        cy.get('[data-cy="borrow-the-hobbit"]').click();
        cy.get('[data-cy="status-the-hobbit"]')
            .should("have.text", "Unavailable");

        //Borroe Title C -> Confirm it becomes unavailable
        cy.get('[data-cy="borrow-the-picture-of-dorian-gray"]').click();
        cy.get('[data-cy="status-the-picture-of-dorian-gray"]')
            .should("have.text", "Unavailable");

        //Verify that the Borrower1 Borrow count has increased to 2
        cy.get('[data-cy="borrowed-count"]')
            .should("have.text", "Borrowed books: 2 / 3");

        //Borrower1 logs out and the ligin page is visible
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 3: Borrower2 places a hold on The Hobbit
        login("Ben", "booklover23");

        cy.get('[data-cy="borrow-book"]').click();

        //Click on the hold field for The Hobbit -> Confirm text displays
        cy.get('[data-cy="hold-the-hobbit"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Borrower2 logs out and the main login oage becomes visible    
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 4: Borrower3 places a hold on The Hobbit
        login("Tim", "i_liketoRead47");

        cy.get('[data-cy="borrow-book"]').click();

        //Click on the hold field for The Hobbit -> Confirm text displays
        cy.get('[data-cy="hold-the-hobbit"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Borrower3 logs out and the main login oage becomes visible
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 5: Borrower1 returns Title C
        login("Samir", "sam.123");

        cy.get('[data-cy="return-book"]').click();

        //Make sure The Hobbit is available in the return book list
        cy.get('[data-cy="return-row-the-hobbit"]')
            .should("be.visible")
            .and("contain.text", "The Hobbit");

        //Make sure Title C (The Picture of Dorian Gray) is available in the return book list
        cy.get('[data-cy="return-row-the-picture-of-dorian-gray"]')
            .should("be.visible")
            .and("contain.text", "The Picture of Dorian Gray");

        //Click the return field for Title C
        cy.get('[data-cy="return-the-picture-of-dorian-gray"]').click();

        //Verify the borrow count has decreased by 1
        cy.get('[data-cy="borrowed-count"]')
            .should("have.text", "Borrowed books: 1 / 3");

        //Make sure a message for successful return is displayed
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Return successful.");

        //Title C becomes available after being returned
        cy.get('[data-cy="returned-status"]')
            .should("be.visible")
            .and("have.text", "The Picture of Dorian Gray: Available");

        //Title C is no longer listed when you click Return Book
        cy.get('[data-cy="return-row-the-picture-of-dorian-gray"]')
            .should("not.exist");


        //Step 6: Borrower1 returns The Hobbit
        cy.get('[data-cy="return-the-hobbit"]').click();

        //Make sure the count decreases again by 1
        cy.get('[data-cy="borrowed-count"]')
            .should("have.text", "Borrowed books: 0 / 3");

        //Make sure a message for successful return is displayed
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Return successful.");

        //Borrower1 should logout and the main login page should be displayed
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        // STEP 7: Borrower3 logs in before Borrower2 (No hold notification should be displayed)
        login("Tim", "i_liketoRead47");

        cy.get('[data-cy="dashboard"]')
            .should("be.visible");

        //Borrower3 receives no notification because Borrower2 is first in the hold queue
        cy.get('[data-cy="notification"]')
            .should("not.exist");

        //When Borrower3 clicks Borrow Book,the list shoukd still show that The Hobbit is unavailable    
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="status-the-hobbit"]')
            .should("have.text", "Unavailable");

        
        cy.get('[data-cy="borrow-the-hobbit"]')
            .should("not.exist");

        //Borrower3 logs out and the main login page is displayed
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 8: Borrower2 receives a notification and borrows The Hobbit
        login("Ben", "booklover23");

        //Verify that a notification is visible for Borrower2 (As first in queue). Text should match
        cy.get('[data-cy="notification"]')
            .should("be.visible")
            .and("have.text", "Your held book, The Hobbit, is now available.");

        //For Borrower2 specifically, when you click Borrow Book -> The status for the book should be Available
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="status-the-hobbit"]')
            .should("have.text", "Available");

        //Borrower2 successully borrows The Hobbit and a display message is viisble and the text matches
        cy.get('[data-cy="borrow-the-hobbit"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Borrowing successful.");

        //Borrower2 logs out and the login page becomes visible    
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 9: Borrower2 logs in again and returns The Hobbit
        login("Ben", "booklover23");

        //Click Return book field -> Click Return on The Hobbit
        cy.get('[data-cy="return-book"]').click();
        cy.get('[data-cy="return-the-hobbit"]').click();

        //Verify that the message for a successful return is displayed and matches
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Return successful.");

        //Borrower2 logs out after return
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 10: Borrower3 receives a notification and borrows The Hobbit (Similar process to what Borrower 2 recieves)
        login("Tim", "i_liketoRead47");

        //Verify the notification is visible and matches what is expected
        cy.get('[data-cy="notification"]')
            .should("be.visible")
            .and("have.text", "Your held book, The Hobbit, is now available.");

        //Borrower3 clicks Borrow Book and sees that The Hobbit is Available
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="status-the-hobbit"]')
            .should("have.text", "Available");

        //The borrower clicks "Borrow" on The Hobbit and a message for successful borrowing is displayed
        cy.get('[data-cy="borrow-the-hobbit"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Borrowing successful.");

        //Borrowr logs out and the main login page is shown
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");
    });

    //DO CYPRESS TESTING FOR UC-04. FOLLOW LEC 16 AND HOW TO SET UP TESTS
    it("Scenario 4: UC-04 Librarian Add Book", () => {

        cy.visit("/");


        //Step 1: Librarian1 adds a new title (Sam I Am) with copy number 1
        login("Ruth", "keep!quiet");

        cy.get('[data-cy="add-book"]').click();

        cy.get('[data-cy="add-title"]').type("Sam I Am");

        cy.get('[data-cy="add-author"]').type("Dr. Seuss");

        cy.get('[data-cy="add-copy-number"]').type("1");

        cy.get('[data-cy="add-book-submit"]').click();

        //Verify the book was successfully added and the message matches
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Book copy added successfully.");

        //Librarian1 logs out and the hime page is shown
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 2: Borrower1 borrows Sam I Am
        login("Samir", "sam.123");

        //When clicked borrow book -> The new title is visible
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="title-sam-i-am"]')
            .should("be.visible")
            .and("have.text", "Sam I Am");

        //Verify the status of the title says Available
        cy.get('[data-cy="status-sam-i-am"]')
            .should("have.text", "Available");

        //Borrower1 borrows the book and a successful message is displayed and the text matches with what is expected
        cy.get('[data-cy="borrow-sam-i-am"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Borrowing successful.");

        //Verify after borrowing the status shows Unavailable
        cy.get('[data-cy="status-sam-i-am"]')
            .should("have.text", "Unavailable");

        //Borrower1 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 3: Librarian2 adds another copy of Sam I Am

        login("Rachael", "bestLibrarianEver_");

        cy.get('[data-cy="add-book"]').click();

        cy.get('[data-cy="add-title"]').type("Sam I Am");

        cy.get('[data-cy="add-author"]').type("Dr. Seuss");

        cy.get('[data-cy="add-copy-number"]').type("2");

        cy.get('[data-cy="add-book-submit"]').click();

        //Verify the book copy was successfully added for Sam I Am
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Book copy added successfully.");

        //Librarian2 logs out and we return to the login page
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 4: Borrower2 borrows the second copy of Sam I Am
        login("Ben", "booklover23");

        //Borrower2 clicks Borrow Book field and checks to see that the status for new copy is Available
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="status-sam-i-am"]')
            .should("have.text", "Available");

        //Borrower2 borrows Sam I Am and then validate the transaction was complete and the message shows
        cy.get('[data-cy="borrow-sam-i-am"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Borrowing successful.");

        //Borrower2 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 5: Borrower3 puts a hold on Sam I Am as both copies have been borrowed
        login("Tim", "i_liketoRead47");

        //Click Borrow Book field and cerify that status is Unavailable as both book copies are borrowed
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="status-sam-i-am"]')
            .should("have.text", "Unavailable");

        //Borrower3 places a hold on Sam I Am and the message is displayed for a sucessful hold
        cy.get('[data-cy="hold-sam-i-am"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Borrower3 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 6: Librarian1 attempts to add copy number 3

        login("Ruth", "keep!quiet");

        cy.get('[data-cy="add-book"]').click();

        cy.get('[data-cy="add-title"]').type("Sam I Am");

        cy.get('[data-cy="add-author"]').type("Dr. Seuss");

        cy.get('[data-cy="add-copy-number"]').type("3");

        cy.get('[data-cy="add-book-submit"]').click();

        //The system will display an error message as a copy cannot be added when there is a hold queue
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Cannot add a copy while the title has an active hold queue.");

        //Librarian1 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");
    });

    //DO CYPRESS TESTING FOR UC-05. FOLLOW LEC 16 AND HOW TO SET UP TESTS
    it("Scenario 5: UC-05 Librarian Remove Book", () => {

        cy.visit("/");


        //Step 1: Borrower1 borrows The Hobbit
        login("Samir", "sam.123");

        //Click Borrow Book -> Click Borrow for The Hobbit
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="borrow-the-hobbit"]').click();

        //Once borrowed the message should match and give a succesful transaction
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Borrowing successful.");

        //Borrower1 logs out and the login page becomes visible again
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 2: Librarian1 attempts to remove a checked-out copy
        login("Ruth", "keep!quiet");

        //Click remove Book field -> Make sure the catalog of books to remove is visible
        cy.get('[data-cy="remove-book"]').click();
        cy.get('[data-cy="removal-catalog"]')
            .should("be.visible");

        //Verify The Hobbit is listed in the removal catalog
        cy.get('[data-cy="remove-title-the-hobbit"]')
            .should("be.visible")
            .and("have.text", "The Hobbit");

        //The physical copy of The Hobbit is displayed
        cy.get('[data-cy="copy-the-hobbit-16"]')
            .should("be.visible")
            .and("contain.text", "Copy 16");

        //The selected physical copy is checked out
        cy.get('[data-cy="copy-status-the-hobbit-16"]')
            .should("have.text", "Checked Out");

        cy.get('[data-cy="remove-the-hobbit-16"]').click();

        //The system rejects removal of a checked-out copy and displays the appropriate error message
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Cannot remove a checked-out book copy.");

        //The rejected removal does not delete the copy
        cy.get('[data-cy="copy-the-hobbit-16"]')
            .should("be.visible");


        //Step 3: Librarian1 removes the only copy of Title C (The Picture of Dorian Gray)
        cy.get('[data-cy="remove-the-picture-of-dorian-gray-3"]').click();

        //The system confirms successful removal and the removal message matches
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Removal successful.");

        //Removing the final physical copy removes the entire title from the collection. Make sure it is not un the catalog anymore
        cy.get('[data-cy="remove-row-the-picture-of-dorian-gray"]')
            .should("not.exist");


        //Step 4: Librarian1 adds and removes a copy of Title E
        cy.get('[data-cy="add-book"]').click();

        cy.get('[data-cy="add-title"]').type("Dungeon Crawler Carl");

        cy.get('[data-cy="add-author"]').type("Matt Dinniman");

        cy.get('[data-cy="add-copy-number"]').type("2");

        cy.get('[data-cy="add-book-submit"]').click();

        //Verify the new copy was successfully added
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Book copy added successfully.");

        //Click Remove Book -> Through the list berify that the book has two copies now
        cy.get('[data-cy="remove-book"]').click();
        cy.get('[data-cy="copy-count-dungeon-crawler-carl"]')
            .should("have.text", "2");

        cy.get('[data-cy="remove-dungeon-crawler-carl-2"]').click();

        //The system confirms successful removal of the additional physical copy
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Removal successful.");

        //Verify the book title is still visible in the list
        cy.get('[data-cy="remove-title-dungeon-crawler-carl"]')
            .should("be.visible")
            .and("have.text", "Dungeon Crawler Carl");

        //Removing one of two copies leaves one remaining copy
        cy.get('[data-cy="copy-count-dungeon-crawler-carl"]')
            .should("have.text", "1");

        //The original physical copy remains in the collection
        cy.get('[data-cy="copy-dungeon-crawler-carl-5"]')
            .should("be.visible");

        //The removed physical copy is no longer listed
        cy.get('[data-cy="copy-dungeon-crawler-carl-2"]')
            .should("not.exist");

        //The Librarian1 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        // STEP 5: Borrower2 verifies the updated collection and places a hold
        login("Ben", "booklover23");

        //The borrowing catalog has been displayed after clicking Borrow Book and viewing the catalog
        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="borrowing-catalog"]')
            .should("be.visible");

        // Verifies Step 5: Title C is no longer listed in the borrowing catalog
        cy.get('[data-cy="book-the-picture-of-dorian-gray"]')
            .should("not.exist");

        //Title E remains available to borrowers because its original physical copy was not removed.
        cy.get('[data-cy="status-dungeon-crawler-carl"]')
            .should("have.text", "Available");

        //The borrower places a hold on The Hobbit as it has already been checked out
        cy.get('[data-cy="hold-the-hobbit"]').click();

        //Borrower2 successfully places a hold on The Hobbit and message is validated
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Borrower logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 6: Borrower3 places a hold on The Hobbit
        login("Tim", "i_liketoRead47");

        cy.get('[data-cy="borrow-book"]').click();
        cy.get('[data-cy="hold-the-hobbit"]').click();

        //Borrower3 successfully joins the hold queue and hold message os validated
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Hold placed successfully.");

        //Borrower3 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 7: Borrower1 returns The Hobbit

        login("Samir", "sam.123");

        //Brrower clicks Return Book and finds the Hobbit and clicks return for it
        cy.get('[data-cy="return-book"]').click();
        cy.get('[data-cy="return-the-hobbit"]').click();

        //Borrower1 successfully returns The Hobbit and message is validated
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Return successful.");

        //Borrower1 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");


        //Step 8: Librarian1 attempts to remove a copy with an active hold queue

        login("Ruth", "keep!quiet");

        cy.get('[data-cy="remove-book"]').click();

        //The physical copy is now available because Borrower1 successfully returned it
        cy.get('[data-cy="copy-status-the-hobbit-16"]')
            .should("have.text", "Available");

        //Click remove for The Hobbit -> Should fail as there is an active hold queue -> Display/validate the message
        cy.get('[data-cy="remove-the-hobbit-16"]').click();
        cy.get('[data-cy="message"]')
            .should("be.visible")
            .and("have.text", "Cannot remove a book copy while the title has an active hold queue.");

        //The rejected removal leaves the physical copy in the library collection
        cy.get('[data-cy="copy-the-hobbit-16"]')
            .should("be.visible");

        //Librarian1 logs out
        cy.get('[data-cy="logout"]').click();
        cy.get('[data-cy="login-page"]')
            .should("be.visible");

    });
});