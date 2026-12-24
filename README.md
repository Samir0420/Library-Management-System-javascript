# Library Management System — JavaScript

A full-stack web application that simulates library operations, including book borrowing, returns, reservations, and inventory management. It combines a browser-based interface with a Node.js and Express backend and automated end-to-end testing.

**JavaScript · HTML · CSS · Node.js · Express 5 · Cypress 15**

## Project Overview

The goal of this project is to demonstrate the transition from a standalone, object-oriented domain model to a functional web application. The core library business logic was adapted from an original Java implementation into JavaScript, exposed through a REST API, and connected to a browser-based interface.

The project emphasizes separation of concerns, validation of business rules, and automated verification of user workflows.

## Related Repository

**[Library Management System — Java (Original Business Logic)](https://github.com/Samir0420/Library-Management-System-java)**

Visit the Java repository to explore the original domain classes, object-oriented design, console application, and JUnit tests underpinning the web implementation.

| Implementation | Focus |
| --- | --- |
| [Java](https://github.com/Samir0420/Library-Management-System-java) | Object-oriented domain model, business rules, console application, unit and acceptance testing |
| JavaScript (this repository) | Web interface, JavaScript implementation of the business logic, REST API, browser-based acceptance testing |

Both implementations run independently. This web application does not require a running Java backend.

## Features

### Borrower
- Log in and log out through a role-specific interface.
- Browse books and view their availability.
- Borrow and return books, with a maximum of three active loans.
- Place holds on unavailable books and view hold-availability notifications.
- View borrowing confirmations and current loans.

### Librarian
- Add new book titles and physical copies.
- View the book inventory and individual copy statuses.
- Remove eligible book copies.
- Enforce validation rules for copy numbers, checked-out books, and active holds.

## Architecture

The application separates its browser interface, API, and business logic:

```text
Browser (HTML, CSS, JavaScript)
             │
             ▼
Express REST API (server.js)
             │
             ▼
LibrarySystem.js (business rules)
             │
             ▼
initialData.js (in-memory demo data)
```

| Path | Purpose |
| --- | --- |
| `public/` | Browser interface: HTML, CSS, and client-side JavaScript. |
| `src/LibrarySystem.js` | Core library operations, role checks, and business rules. |
| `src/initialData.js` | Predefined demonstration users and book catalog. |
| `server.js` | Express server and REST API routes. |
| `cypress/e2e/` | Automated browser-based acceptance tests. |
| `package.json` | Dependencies and application/test scripts. |

## Getting Started

### Prerequisites

- Node.js 22.x
- npm
- Git
- Google Chrome (required by the configured Cypress test command)

### Run the application

Clone the repository and install its dependencies:

```bash
git clone https://github.com/Samir0420/Library-Management-System-javascript.git
cd Library-Management-System-javascript
npm install
```

Start the Express server:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The project includes a predefined catalog of 20 book titles and demonstration borrower and librarian accounts. Refer to [`src/initialData.js`](src/initialData.js) for the local demo login details.

No Java installation, external database, or API keys are required.

## Automated End-to-End Testing

The Cypress acceptance suite interacts with the web application through its browser interface to verify key user workflows:

- User login
- Book borrowing
- Book returns
- Librarian book additions
- Librarian book removals

The application provides a reset mechanism that restores the initial library state between test scenarios.

With the Express server running, open a second terminal in the repository and execute:

```bash
npm run cypress:run
```

To explore the tests interactively, use:

```bash
npx cypress open
```

## Skills & Practices Developed

- Full-stack development with JavaScript, Node.js, and Express.
- REST API design and frontend-to-backend integration.
- Translation of object-oriented business logic between Java and JavaScript.
- Role-based workflows, input validation, and in-memory state management.
- End-to-end acceptance testing with Cypress and repeatable test setup.
- Debugging, incremental development, refactoring, and version control with Git.

## Scope & Development Notes

This is a local demonstration application with in-memory data and a simplified single-user session. Its predefined credentials and reset functionality are intended for local development and testing, not production use.

AI assistance was used for the Java-to-JavaScript adaptation, API and UI implementation, and troubleshooting. The Cypress tests were authored independently.

**Developed by [Samir Patel](https://github.com/Samir0420).**
