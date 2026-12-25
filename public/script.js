const form = document.getElementById("input-area")
const input = document.getElementById("random-number");
const activeMessage = document.getElementById("active-message");
const messageContainer = document.getElementById("message-container");
const url = new URL("http://127.0.0.1:3000/");

async function submitValue(value){
    try {
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ number: Number(value)})
        }

        const response = await fetch(url, options);

        if (!response.ok)
            throw new Error(`Response Status: ${response.status}`);
        console.log(response.body);
   
        return true;
    } catch (error) {
        console.error(error.message);
        return false;
    }
}

input.addEventListener("input", () => {
    if (input.value !== "" && input.checkValidity()) {
        activeMessage.textContent = "Press Enter to submit";
        messageContainer.hidden = false;
    } else if (input.value === "") {
        activeMessage.textContent = "";
        messageContainer.hidden = true;
    } else {
        activeMessage.textContent = "NOT ALLOWED!";
        messageContainer.hidden = false;
    }
});

form.addEventListener("submit", async (event) => {
    event.preventDefault(); // prevents refreshing page after value submission
    console.log("value submitted 1");

    if (await submitValue(input.value)) {
        activeMessage.textContent = "Your number has been submitted successfully!"
        messageContainer.hidden = false;
    } else {
        activeMessage.textContent = "Uh-oh! Something went wrong!"
        messageContainer.hidden = false;
    }
});