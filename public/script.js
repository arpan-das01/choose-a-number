const form = document.getElementById("input-area")
const input = document.getElementById("random-number");
const activeMessage = document.getElementById("active-message");
const url = new URL("http://127.0.0.1:3000/");

async function submitValue(value){
    try {
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ number: value})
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
    } else if (input.value === "") {
        activeMessage.textContent = "";
    } else {
        activeMessage.textContent = "NOT ALLOWED!";
    }
});

form.addEventListener("submit", async (event) => {
    event.preventDefault(); // prevents refreshing page after value submission
    console.log("value submitted 1");

    if (await submitValue(input.value))
        activeMessage.textContent = "Your number has been submitted successfully!"
    else
        activeMessage.textContent = "Uh-oh! Something went wrong!"
    

    
    /*try{
        const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain",
        },
        body: numberString,
        });
        console.log(response);
    }catch(error){
        console.log(error);
    }
    
    console.log("value submitted 2");*/
});