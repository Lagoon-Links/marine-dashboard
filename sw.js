const apiKey = "3533f4d12a9b222fcd2201528d195352";

let lat = 28.35, lon = -80.73;
let lastLightningAlert = 0;

/* CLOCK */
setInterval(() => {
    const now = new Date();
    date.innerText = now.toLocaleDateString();
    time.innerText = "Time: " + now.toLocaleTimeString();
}, 1000);

/* GPS */
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
        gps.innerText = `GPS: ${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
    });
}

/* MODE TOGGLE */
const modeBtn = document.getElementById("modeBtn");

function updateBtn() {
    if (document.body.classList.contains("night")) {
        modeBtn.innerText = "Day Mode";
    } else {
        modeBtn.innerText = "Night Mode";
    }
}

modeBtn.onclick = () => {
    if (document.body.classList.contains("night")) {
        document.body.classList.remove("night");
        document.body.classList.add("day");
    } else if (document.body.classList.contains("day")) {
        document.body.classList.remove("day");
        document.body.classList.add("night");
    } else {
        document.body.classList.add("night");
    }
    updateBtn();
};

updateBtn();

/* GAUGE TICKS */
function drawTicks(id, max, step) {
    let g = document.getElementById(id);
    for (let i = 0; i <= max; i += step) {
        let a = (i / max) * 180 - 90;

        let x1 = 80 + Math.cos(a * Math.PI / 180) * 60;
        let y1 = 80 + Math.sin(a * Math.PI / 180) * 60;
        let x2 = 80 + Math.cos(a * Math.PI / 180) * 70;
        let y2 = 80 + Math.sin(a * Math.PI / 180) * 70;

        let line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", x1);
        line.setAttribute("y1", y1);
        line.setAttribute("x2", x2);
        line.setAttribute("y2", y2);
        line.setAttribute("stroke", "currentColor");
        g.appendChild(line);

        if (i % (step * 2) === 0) {
            let tx = 80 + Math.cos(a * Math.PI / 180) * 50;
            let ty = 80 + Math.sin(a * Math.PI / 180) * 50;

            let text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", tx);
            text.setAttribute("y", ty);
            text.textContent = i;
            g.appendChild(text);
        }
    }
}

drawTicks("tempTicks", 120, 10);
drawTicks("windTicks", 50, 5);

/* NEEDLE */
function setNeedle(id, val, max) {
    let angle = (val / max) * 180 - 90;
    document.getElementById(id)
        .setAttribute("transform", `rotate(${angle} 80 80)`);
}

/* WEATHER */
async function getWeather() {
    let r = await fetch(`https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&units=imperial&appid=${apiKey}`);
    let d = await r.json();

    setNeedle("tempNeedle", d.current.temp, 120);
    tempText.innerText = Math.round(d.current.temp) + "°F";

    setNeedle("windNeedle", d.current.wind_speed, 50);
    windText.innerText = Math.round(d.current.wind_speed) + " mph";

    needle.style.transform = `rotate(${d.current.wind_deg}deg)`;
    windDirText.innerText = d.current.wind_deg + "°";

    sunrise.innerText = "Sunrise: " + new Date(d.current.sunrise * 1000).toLocaleTimeString();
    sunset.innerText = "Sunset: " + new Date(d.current.sunset * 1000).toLocaleTimeString();

    if (d.alerts) {
        alertBar.style.background = "red";
        alertBar.innerText = d.alerts[0].event;
    } else {
        alertBar.innerText = "";
        alertBar.style.background = "";
    }
}

/* BUOY */
async function getBuoy() {
    try {
        let r = await fetch("https://www.ndbc.noaa.gov/data/realtime2/41009.txt");
        let t = await r.text();
        let l = t.split("\n")[2].split(/\s+/);

        buoy.innerText = `Waves ${l[8]}ft @ ${l[9]}s`;
        swellArrow.style.transform = `rotate(${l[11]}deg)`;
    } catch (e) {}
}

/* LIGHTNING ALERT (SIM) */
function checkLightning() {
    let d = Math.random() * 30;
    if (d < 15 && Date.now() - lastLightningAlert > 60000) {
        alertBar.style.background = "orange";
        alertBar.innerText = `⚡ Lightning ${d.toFixed(1)} mi`;
        lastLightningAlert = Date.now();
    }
}

/* INIT */
getWeather();
getBuoy();
checkLightning();

/* LOOP */
setInterval(getWeather, 300000);
setInterval(getBuoy, 600000);
setInterval(checkLightning, 30000);