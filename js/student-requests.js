
async function submitRequest(formId, endpoint, messageId) {
    const form = document.getElementById(formId);
    const message = document.getElementById(messageId);

    if (!form || !message) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const button = form.querySelector("button");
        const originalText = button.textContent;

        button.disabled = true;
        button.textContent = "Submitting...";
        message.textContent = "";

        try {
            const formData = new FormData(form);

            const response = await fetch(endpoint, {
                method: "POST",
                body: formData
            });

           const responseText = await response.text();

console.log("Server response:", responseText);

let data;

try {
    data = JSON.parse(responseText);
} catch (error) {
    throw new Error("PHP returned an invalid response. Check Console.");
}

            if (data.success) {
                message.textContent =
                    data.message +
                    (data.application_no
                        ? " Application ID: " + data.application_no
                        : "");

                message.style.color = "#86efac";
                form.reset();
            } else {
                message.textContent = data.message || "Submission failed.";
                message.style.color = "#fca5a5";
            }

        } catch (error) {
            console.error(error);

            message.textContent =
                "Unable to submit. Please check your server connection.";

            message.style.color = "#fca5a5";

        } finally {
            button.disabled = false;
            button.textContent = originalText;
        }
    });
}

// Revaluation Application
submitRequest(
    "revaluationForm",
    "php/revaluation_submit.php",
    "revaluationMessage"
);

// Challenge Examination Application
submitRequest(
    "challengeForm",
    "php/submit_challenge.php",
    "challengeMessage"
);
