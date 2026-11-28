
// Select the login form
const loginForm = document.getElementById("loginForm");

// Select the message paragraph
const message = document.getElementById("message");

// Listen for form submission
loginForm.addEventListener("submit", function(event) {

    // Stop the default form submission
    event.preventDefault();

    // Get username and password
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    // Check empty fields
    if (username === "" || password === "") {

        message.textContent = "Please fill all fields.";
        message.style.color = "red";

    } else {

        message.textContent = "Frontend working! Backend login integration is next.";
        message.style.color = "green";

    }

});
