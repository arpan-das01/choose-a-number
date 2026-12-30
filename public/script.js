const form = document.getElementById("input-area");
const input = document.getElementById("random-number");
const activeMessage = document.getElementById("active-message");
const messageContainer = document.getElementById("message-container");

const statContainer = document.getElementById("stats-container");
const statMessage = document.getElementById("stat-message");
const bar1 = document.getElementById("bar-1");
const bar2 = document.getElementById("bar-2");
const bar3 = document.getElementById("bar-3");
const bar4 = document.getElementById("bar-4");
const bar5 = document.getElementById("bar-5");

const percentage1 = document.getElementById("percentage-1");
const percentage2 = document.getElementById("percentage-2");
const percentage3 = document.getElementById("percentage-3");
const percentage4 = document.getElementById("percentage-4");
const percentage5 = document.getElementById("percentage-5");

async function restorePreviousSubmission(){
    const submittedNumber = localStorage.getItem("submittedNumber");

    if (submittedNumber !== null) {
        form.hidden = true;
        messageContainer.hidden = true;
        updateStats(await getStats());
        updateStatsMessage(Number(submittedNumber));
        statContainer.hidden = false;
    }
}

async function submitValue(value){
    try {
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ number: Number(value)})
        }

        const response = await fetch("/api/submit", options);

        if (!response.ok)
            throw new Error(`Response Status: ${response.status}`);
        console.log(response.body);
   
        return true;
    } catch (error) {
        console.error(error.message);
        return false;
    }
}

async function getStats(){
    try {
        const response = await fetch("/api/stats");
        const stats = await response.json();

        if (!response.ok)
            throw new Error(`Response Status: ${response.status}`);

        return stats;
    } catch (error) {
        console.error("Failed to fetch statistics: ", error);
        return null;
    }
}

function updateStats(rawCounts){
    const totalCount = rawCounts.reduce((accumulator, currentItemValue) => accumulator + currentItemValue, 0);

    bar1.style.width = `${rawCounts[0]*100/totalCount}%`;
    percentage1.textContent = `${(rawCounts[0]*100/totalCount).toFixed(2)}%`;

    bar2.style.width = `${rawCounts[1]*100/totalCount}%`;
    percentage2.textContent = `${(rawCounts[1]*100/totalCount).toFixed(2)}%`;

    bar3.style.width = `${rawCounts[2]*100/totalCount}%`;
    percentage3.textContent = `${(rawCounts[2]*100/totalCount).toFixed(2)}%`;

    bar4.style.width = `${rawCounts[3]*100/totalCount}%`;
    percentage4.textContent = `${(rawCounts[3]*100/totalCount).toFixed(2)}%`;

    bar5.style.width = `${rawCounts[4]*100/totalCount}%`;
    percentage5.textContent = `${(rawCounts[4]*100/totalCount).toFixed(2)}%`;
}

function updateStatsMessage(value){
    let percentage = null;
    if (value >= 0 && value <= 200)
        percentage = percentage1.textContent;
    else if (value >= 201 && value <= 400)
        percentage = percentage2.textContent;
    else if (value >= 401 && value <= 600)
        percentage = percentage3.textContent;
    else if (value >= 601 && value <= 800)
        percentage = percentage4.textContent;
    else if (value >= 801 && value <= 1000)
        percentage = percentage5.textContent;

    statMessage.textContent = `You're among ${percentage} of the poeple!`;
}

//localStorage.removeItem("submittedNumber");
restorePreviousSubmission();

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
        localStorage.setItem("submittedNumber", input.value);
        activeMessage.textContent = "Your number has been submitted successfully!"
        messageContainer.hidden = false;
        updateStats(await getStats());
        updateStatsMessage(input.value);
        messageContainer.hidden = true;
        statContainer.hidden = false;
        form.hidden = true;
    } else {
        activeMessage.textContent = "Uh-oh! Something went wrong!"
        statContainer.hidden = true;
        messageContainer.hidden = false;
    }
});