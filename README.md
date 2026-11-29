# Library Management System — Assignment 3

**Course:** COMP 4004 — Software Quality Assurance  
**Student:** Samir Patel  
**Student Number:** 101265943

## Project Overview
This is Assignment 3 of COMP 4004 where we make a web application
for our Library Management System. The application is developed
using JavaScript, HTML, CSS, Node.js, Express. We do Acceptance Testing scenarios using Cypress

## Setup

Required technologies:

- Node.js 22.x (22.23.5 or later)
- npm
- Google Chrome
- Express 5
- Cypress 15

Install the required dependencies:

    npm install (Will automatically install from existing package.json)

## Running the Application

Start the Express server:

    npm start

Open Google Chrome and navigate to:

http://localhost:3000

## Running the Acceptance Tests

Ensure that the Express server is running.

Open a **second terminal** and execute:

    npm run cypress:run

The Cypress acceptance test suite contains five scenarios:

1. UC-01 User Login
2. UC-02 Borrow Book
3. UC-03 Return Book
4. UC-04 Librarian Add Book
5. UC-05 Librarian Remove Book

Each scenario starts with the library restored to its initial state
and interacts with the application through its web interface.

## Initial Data

### User Accounts

| Username | Password | Role |
|----------|----------|------|
| Samir | sam.123 | Borrower |
| Ben | booklover23 | Borrower |
| Tim | i_liketoRead47 | Borrower |
| Pam | hardcoverLover | Borrower |
| Mort | ineedsome@coffee | Borrower |
| Ruth | keep!quiet | Librarian |
| Rachael | bestLibrarianEver_ | Librarian |

### Initial Book Collection

Each title initially has one available physical copy.

| Title | Author | Copy Number |
|-------|--------|-------------|
| A Game of Thrones (A Song of Ice and Fire, #1) | George R.R. Martin | 1 |
| The Secret History | Donna Tartt | 2 |
| The Picture of Dorian Gray | Oscar Wilde | 3 |
| 1984 | George Orwell | 4 |
| Dungeon Crawler Carl | Matt Dinniman | 5 |
| Piranesi | Susanna Clarke | 6 |
| Project Hail Mary | Andy Weir | 7 |
| The Seven Year Slip | Ashley Poston | 8 |
| Red Rising (Red Rising Saga, #1) | Pierce Brown | 9 |
| The Great Gatsby | F. Scott Fitzgerald | 10 |
| Funny Story | Emily Henry | 11 |
| The Silent Patient | Alex Michaelides | 12 |
| Gone Girl | Gillian Flynn | 13 |
| And Then There Were None | Agatha Christie | 14 |
| Recursion | Blake Crouch | 15 |
| The Hobbit | J. R. R. Tolkien | 16 |
| 11/22/63 | Stephen King | 17 |
| Verity | Colleen Hoover | 18 |
| Frankenstein | Mary Shelly | 19 |
| The Brothers Karamazov | Fyodor Dostoevsky | 20 |

## AI Usage

ChatGPT was used to assist with writing the
existing Java business logic into JavaScript, developing the Express
REST API, implementing the web interface, and troubleshooting any issues

I did not use AI for the Cypress tests. Cypress testing was all written
while referring to the Week 10 - Lecture 16 Cypress UI Testing slides