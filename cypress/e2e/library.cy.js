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
});