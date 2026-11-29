//Follow SimpleDemo file from Week 10
const { defineConfig } = require("cypress");

module.exports = defineConfig({
    e2e: {
        baseUrl: "http://localhost:3000", viewportWidth: 1280, viewportHeight: 800,
        supportFile: false //Don't have any support files as we defined login function directly inside library.cy.js
    }
});