//Retrieve the HTML elements
const loginPage = document.getElementById("login-page");
const loginForm = document.getElementById("login-form");
const dashboard = document.getElementById("dashboard");
const message = document.getElementById("message");
const notifications = document.getElementById("notifications");
const operations = document.getElementById("operations");
const operationContent = document.getElementById("operation-content");

//Send an HTTP request to the Express REST API
async function apiRequest(endpoint, method = "GET", data = null) {

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    try {

        const response = await fetch(endpoint, options);

        return await response.json();

    } catch (error) {

        return {
            success: false,
            message: "Unable to communicate with the server."
        };
    }
}

// Display a success or error message on the webpage
function showMessage(text, success) {

    message.textContent = text;

    message.className = success ? "success" : "error";

    message.hidden = false;
}

// Clear the currently displayed message
function clearMessage() {

    message.textContent = "";

    message.hidden = true;
}

// Display the login page and hide the dashboard
function showLoginPage() {

    loginPage.hidden = false;

    dashboard.hidden = true;

    loginForm.reset();

    operations.replaceChildren();

    notifications.replaceChildren();

    notifications.hidden = true;

    operationContent.replaceChildren();
}

// Display all available hold notifications
function showNotifications(userNotifications) {

    notifications.replaceChildren();

    for (const text of userNotifications) {

        const notification = document.createElement("div");

        notification.className = "notification";

        notification.setAttribute("data-cy", "notification");

        notification.textContent = text;

        notifications.appendChild(notification);
    }

    notifications.hidden = userNotifications.length === 0;
}

// Display the authenticated user's dashboard
function showDashboard(result) {

    loginPage.hidden = true;

    dashboard.hidden = false;

    document.getElementById("welcome-message").textContent =
        `Welcome, ${result.user.username}`;

    document.getElementById("user-role").textContent =
        `Role: ${result.user.role}`;

    showNotifications(result.notifications);

    operations.replaceChildren();

    operationContent.replaceChildren();

    const operationSelectors = {
        "Borrow Book": "borrow-book",
        "Return Book": "return-book",
        "Add Book": "add-book",
        "Remove Book": "remove-book",
        "Log Out": "logout"
    };

    for (const operation of result.operations) {

        const button = document.createElement("button");

        button.textContent = operation;

        button.setAttribute(
            "data-cy",
            operationSelectors[operation]
        );

        button.addEventListener("click", () => {

            if (operation === "Log Out") {
                logout();
            } else {
                showOperation(operation);
            }
        });

        operations.appendChild(button);
    }
}

// Display the selected operation
function showOperation(operation) {

    clearMessage();

    operationContent.replaceChildren();

    switch (operation) {

        case "Borrow Book":
            showBorrowPage();
            break;

        case "Return Book":
            showReturnPage();
            break;

        default:
            operationContent.textContent = operation;
    }
}

// Handle submission of the login form
loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    clearMessage();

    const username = document.getElementById("username").value;

    const password = document.getElementById("password").value;

    const result = await apiRequest("/api/login", "POST", {
        username: username,
        password: password
    });

    if (!result.success) {

        showMessage(result.message, false);

        return;
    }

    loginForm.reset();

    showDashboard(result);

    showMessage(result.message, true);
});

// Log out the authenticated user
async function logout() {

    const result = await apiRequest("/api/logout", "POST");

    if (result.success) {

        showLoginPage();

        showMessage(result.message, true);

    } else {

        showMessage(result.message, false);
    }
}

// Convert a book title into a stable identifier
function bookKey(title) {

    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

// Create and append a table cell
function addTableCell(row, text, selector = null) {

    const cell = document.createElement("td");

    cell.textContent = text;

    if (selector !== null) {
        cell.setAttribute("data-cy", selector);
    }

    row.appendChild(cell);

    return cell;
}

// Create a button with a specified action
function createActionButton(text, selector, action) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = text;

    button.setAttribute("data-cy", selector);

    button.addEventListener("click", async () => {

        button.disabled = true;

        try {
            await action();
        } finally {
            button.disabled = false;
        }
    });

    return button;
}

// Display the borrower's current borrowed book count
function displayBorrowedCount(count) {

    const countElement = document.createElement("p");

    countElement.className = "borrowed-count";

    countElement.setAttribute("data-cy", "borrowed-count");

    countElement.textContent = `Borrowed books: ${count} / 3`;

    operationContent.appendChild(countElement);
}

// Display the borrowing catalog
async function showBorrowPage() {

    const result = await apiRequest("/api/borrow/catalog");

    if (!result.success) {
        showMessage(result.message, false);
        return;
    }

    operationContent.replaceChildren();

    // Page heading
    const heading = document.createElement("h2");

    heading.textContent = "Borrow Book";

    operationContent.appendChild(heading);

    // Display current borrowed book count
    displayBorrowedCount(result.borrowedCount);

    // Create the catalog table
    const table = document.createElement("table");

    table.setAttribute("data-cy", "borrowing-catalog");

    const tableHead = document.createElement("thead");

    tableHead.innerHTML = `
        <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Availability</th>
            <th>Action</th>
        </tr>
    `;

    table.appendChild(tableHead);

    const tableBody = document.createElement("tbody");

    // Create a row for every book title
    for (const book of result.books) {

        const key = bookKey(book.title);

        const row = document.createElement("tr");

        row.setAttribute("data-cy", `book-${key}`);

        // Title and author
        addTableCell(row, book.title, `title-${key}`);

        addTableCell(row, book.author, `author-${key}`);

        // Availability status
        const statusCell = addTableCell(
            row,
            book.availability,
            `status-${key}`
        );

        statusCell.className =
            book.availability === "Available"
                ? "available"
                : "unavailable";

        // Create the action column
        const actionCell = document.createElement("td");

        if (book.availability === "Available") {

            const borrowButton = createActionButton(
                "Borrow",
                `borrow-${key}`,
                () => borrowBook(book.title)
            );

            actionCell.appendChild(borrowButton);

        } else if (book.canPlaceHold) {

            const holdButton = createActionButton(
                "Place Hold",
                `hold-${key}`,
                () => placeHold(book.title)
            );

            actionCell.appendChild(holdButton);

        } else {

            actionCell.textContent = "No action available";
        }

        // Indicate that a held title is reserved for this borrower
        if (book.heldForYou) {

            const heldMessage = document.createElement("p");

            heldMessage.className = "held-for-you";

            heldMessage.textContent = "Held for you";

            actionCell.appendChild(heldMessage);
        }

        row.appendChild(actionCell);

        tableBody.appendChild(row);
    }

    table.appendChild(tableBody);

    operationContent.appendChild(table);
}

// Request to borrow a selected book
async function borrowBook(title) {

    const result = await apiRequest("/api/borrow", "POST", {
        title: title
    });

    // Refresh the catalog to reflect current library state
    await showBorrowPage();

    // Refresh hold notifications after successful borrowing
    if (result.success) {
        await refreshNotifications();
    }

    showMessage(result.message, result.success);
}

// Request to place a hold on a selected title
async function placeHold(title) {

    const result = await apiRequest("/api/hold", "POST", {
        title: title
    });

    // Refresh the catalog after attempting a hold
    await showBorrowPage();

    showMessage(result.message, result.success);
}

// Refresh notifications for the current user
async function refreshNotifications() {

    const result = await apiRequest("/api/session");

    if (result.success && result.user !== null) {

        showNotifications(result.notifications);
    }
}

// Display the authenticated borrower's currently borrowed titles
async function showReturnPage() {

    const result = await apiRequest("/api/return/catalog");

    if (!result.success) {
        showMessage(result.message, false);
        return;
    }

    operationContent.replaceChildren();

    // Page heading
    const heading = document.createElement("h2");

    heading.textContent = "Return Book";

    operationContent.appendChild(heading);

    // Display current borrowed book count
    displayBorrowedCount(result.borrowedCount);

    // Handle the case where no books are borrowed
    if (result.books.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.setAttribute("data-cy", "no-borrowed-books");

        emptyMessage.textContent = result.message;

        operationContent.appendChild(emptyMessage);

        return;
    }

    // Create a table of currently borrowed books
    const table = document.createElement("table");

    table.setAttribute("data-cy", "return-catalog");

    const tableHead = document.createElement("thead");

    tableHead.innerHTML = `
        <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Action</th>
        </tr>
    `;

    table.appendChild(tableHead);

    const tableBody = document.createElement("tbody");

    for (const book of result.books) {

        const key = bookKey(book.title);

        const row = document.createElement("tr");

        row.setAttribute("data-cy", `return-row-${key}`);

        addTableCell(row, book.title);

        addTableCell(row, book.author);

        const actionCell = document.createElement("td");

        const returnButton = createActionButton(
            "Return",
            `return-${key}`,
            () => returnBook(book.title)
        );

        actionCell.appendChild(returnButton);

        row.appendChild(actionCell);

        tableBody.appendChild(row);
    }

    table.appendChild(tableBody);

    operationContent.appendChild(table);
}

// Request to return a selected book
async function returnBook(title) {

    const result = await apiRequest("/api/return", "POST", {
        title: title
    });

    // Refresh the return catalog and borrowed book count
    await showReturnPage();

    if (result.success) {

        // Display the returned title's updated availability
        const status = document.createElement("p");

        status.setAttribute("data-cy", "returned-status");

        status.textContent =
            `${result.title}: ${result.availability}`;

        operationContent.appendChild(status);

        await refreshNotifications();
    }

    showMessage(result.message, result.success);
}

// Determine whether a user is already authenticated
async function initializeApplication() {

    const result = await apiRequest("/api/session");

    if (result.success && result.user !== null) {

        showDashboard(result);

    } else {

        showLoginPage();

        if (!result.success) {
            showMessage(result.message, false);
        }
    }
}

initializeApplication();