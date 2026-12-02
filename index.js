const forms = document.querySelectorAll("form");
const menuButtons = document.querySelectorAll("[data-form]");

for (const button of menuButtons) {
    button.addEventListener("click", () => {
        for (const form of forms) {
            form.hidden = form.id !== button.dataset.form;
        }

        for (const menuButton of menuButtons) {
            menuButton.setAttribute("aria-pressed", menuButton === button);
        }
    });
}

const registerPassword = document.querySelector("#register-password");
const strengthMeter = document.querySelector("#strength-meter");
const strengthText = document.querySelector("#strength-text");

function passwordScore(password) {
    const rules = [
        password.length >= 8,
        /[A-Z]/.test(password),
        /[a-z]/.test(password),
        /[0-9]/.test(password)
    ];

    return rules.filter(rule => rule).length;
}

registerPassword.addEventListener("input", () => {
    const score = passwordScore(registerPassword.value);
    strengthMeter.value = score;
    strengthText.textContent = `${score} of 4 rules met`;
});

function todayForInput() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const visitDate = document.querySelector("#visit-date");
visitDate.min = todayForInput();

function findError(form) {
    const fields = form.elements;

    const invalidField = form.querySelector("input:invalid, textarea:invalid");
    if (invalidField) {
        return {
            field: invalidField,
            message: invalidField.dataset.error || invalidField.validationMessage
        };
    }

    const namePattern = /^\p{L}+(?: +\p{L}+)*$/u;

    if (fields.fullName && !namePattern.test(fields.fullName.value.trim().normalize())) {
        return {
            field: fields.fullName,
            message: "Use only letters and spaces in your name."
        };
    }

    switch (form.id) {
        case "login":
            if (fields.password.value.length < 8) {
                return {
                    field: fields.password,
                    message: "Enter at least 8 password characters."
                };
            }
            break;

        case "register":
            if (passwordScore(fields.password.value) < 4) {
                return {
                    field: fields.password,
                    message: "Use at least 8 characters, with uppercase, lowercase, and a number."
                };
            }
            if (fields.password.value !== fields.confirmation.value) {
                return {
                    field: fields.confirmation,
                    message: "The two passwords need to match."
                };
            }
            break;

        case "contact": {
            const phonePattern = /^(?:\+420 ?)?(?:\d{9}|\d{3} \d{3} \d{3})$/;

            if (!phonePattern.test(fields.phone.value.trim())) {
                return {
                    field: fields.phone,
                    message: "Enter a Czech phone number like +420 123 456 789."
                };
            }
            if (fields.message.value.trim().length < 15) {
                return {
                    field: fields.message,
                    message: "Write a message with at least 15 characters."
                };
            }
            break;
        }

    }

    return null;
}

for (const form of forms) {
    form.addEventListener("submit", event => {
        event.preventDefault();

        if (form.id === "booking") {
            visitDate.min = todayForInput();
        }

        const error = findError(form);

        if (error) {
            alert(error.message);
            error.field.focus();
        } else {
            alert("Everything is filled in correctly!");
        }
    });
}