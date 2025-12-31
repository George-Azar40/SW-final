const parking = document.getElementById("parking");
const role = document.getElementById("role");

const freeEl = document.getElementById("free");
const busyEl = document.getElementById("busy");
const reservedEl = document.getElementById("reserved");

const spots = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    status: "free",
    time: 0,
    cost: 0,
    password: null,
    user: null,
    reserveDuration: 0,
    interval: null
}));

function generatePassword() {
    return Math.floor(1000 + Math.random() * 9000);
}

function startTimer(spot) {
    spot.interval = setInterval(() => {
        spot.time++;

        // ✅ بعد انتهاء مدة الحجز فقط
        if (spot.status === "busy" && spot.time > spot.reserveDuration) {
            spot.cost += 0.01;
        }

        render();
    }, 1000);
}

function render() {
    parking.innerHTML = "";

    let free=0, busy=0, reserved=0;
    const isAdmin = role.value === "admin";

    spots.forEach(spot => {
        if (spot.status === "free") free++;
        if (spot.status === "busy") busy++;
        if (spot.status === "reserved") reserved++;

        const box = document.createElement("div");
        box.className = `spot ${spot.status}`;

        box.innerHTML = `
            <h3>🚘 Spot ${spot.id}</h3>
            <p>Status: <b>${spot.status.toUpperCase()}</b></p>
            <p>⏱ ${spot.time}s</p>
            <p>💰 $${spot.cost.toFixed(2)}</p>
        `;

        // 👮 Admin
        if (isAdmin && spot.status === "reserved") {
            box.innerHTML += `
                <div class="admin-box">
                    🔑 Password:
                    <input value="${spot.password}"
                        onchange="updatePassword(${spot.id}, this.value)">
                </div>
            `;
        }

        // 👤 User
        if (!isAdmin) {
            const btns = document.createElement("div");
            btns.className = "buttons";

            btns.innerHTML = `
                <button class="use">Use</button>
                <button class="reserve">Reserve</button>
                <button class="use-res">Use Reserved</button>
            `;

            const [useBtn, resBtn, useResBtn] = btns.children;

            useBtn.onclick = () => {
                if (spot.status !== "free") return alert("Not free!");
                spot.status = "busy";
                spot.time = 0;
                spot.cost = 0;
                spot.reserveDuration = 0;
                startTimer(spot);
            };

            resBtn.onclick = () => {
                if (spot.status !== "free") return alert("Not free!");
                const name = prompt("Your name:");
                const duration = parseInt(prompt("Reservation duration (seconds):"));
                if (!name || !duration) return;

                spot.status = "reserved";
                spot.user = name;
                spot.reserveDuration = duration;
                spot.password = generatePassword();
                spot.time = 0;
                spot.cost = (duration / 10) * 10; // 💰 يدفع مرة وحدة
                alert("Reservation password: " + spot.password);
            };

            useResBtn.onclick = () => {
                if (spot.status !== "reserved") return alert("Not reserved!");
                const pass = prompt("Enter password:");
                if (pass != spot.password) return alert("Wrong password!");

                spot.status = "busy";
                spot.time = 0;
                startTimer(spot);
            };

            box.appendChild(btns);
        }

        parking.appendChild(box);
    });

    freeEl.textContent = free;
    busyEl.textContent = busy;
    reservedEl.textContent = reserved;
}

function updatePassword(id, newPass) {
    const spot = spots.find(s => s.id === id);
    spot.password = newPass;
}

role.onchange = render;
render();
