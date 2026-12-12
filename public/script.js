const form = document.getElementById("input-area")
const input = document.getElementById("random-number");
const activeMessage = document.getElementById("active-message");
const url = new URL("http://127.0.0.1:3000/");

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
    
    try{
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
    
    console.log("value submitted 2");
});