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

    operationContent.textContent = operation;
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