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

    //DO CYPRESS TESTING FOR UC-01. FOLLOW LEC 16 AND HOW TO SET UP TESTS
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
});