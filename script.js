let night = false;

/* MODE BUTTON */
const btn = document.getElementById("modeBtn");

function updateBtn() {
    btn.innerText = document.body.classList.contains("night")
        ? "Day Mode"
        : "Night Mode";
}

btn.onclick = () => {
    document.body.classList.toggle("night");
    updateBtn();
};

updateBtn();

/* CLOCK */
setInterval(() => {
    let now = new Date();
    document.getElementById("date").innerText = now.toLocaleDateString();
    document.getElementById("time").innerText = now.toLocaleTimeString();
}, 1000);

/* GPS */
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
        gps.innerText = `GPS: ${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`;
    });
}

/* GAUGES */
function setNeedle(id, val, max) {
    let angle = (val / max) * 180 - 90;
    document.getElementById(id)
        .setAttribute("transform", `rotate(${angle} 80 80)`);
}

/* MOCK DATA (safe for Vercel testing) */
setInterval(() => {
    let temp = Math.random() * 40 + 50;
    let wind = Math.random() * 20;

    document.getElementById("tempText").innerText = temp.toFixed(0) + "°F";
    document.getElementById("windText").innerText = wind.toFixed(0) + " mph";

    setNeedle("tempNeedle", temp, 120);
    setNeedle("windNeedle", wind, 50);

    document.getElementById("windDirText").innerText = Math.floor(Math.random()*360) + "°";
}, 3000);