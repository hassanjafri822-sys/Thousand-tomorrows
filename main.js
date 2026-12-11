/* =========================================
   A THOUSAND TOMORROWS
   Main interactions + animations
========================================= */

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;


// Generate stars
function createStars() {

    const starfield = document.getElementById("starfield");

    const totalStars = window.innerWidth < 600 ? 65 : 115;

    starfield.innerHTML = "";

    for (let i = 0; i < totalStars; i++) {

        const star = document.createElement("span");

        star.className = "star";

        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";

        star.style.setProperty(
            "--duration",
            (2 + Math.random() * 5) + "s"
        );

        star.style.setProperty(
            "--delay",
            (Math.random() * 5) + "s"
        );

        const size = Math.random() * 2 + 1;

        star.style.width = size + "px";
        star.style.height = size + "px";

        starfield.appendChild(star);

    }

}


// Shooting star
function createShootingStar() {

    if (reducedMotion) return;

    const star = document.createElement("div");

    star.className = "shooting-star";

    star.style.top = (Math.random() * 55 + 5) + "%";

    document.body.appendChild(star);

    setTimeout(() => {
        star.remove();
    }, 1600);

}


// Occasionally create shooting stars
function scheduleShootingStar() {

    const delay = 7000 + Math.random() * 10000;

    setTimeout(() => {

        createShootingStar();

        scheduleShootingStar();

    }, delay);

}


// Enter universe
function enterUniverse() {

    const intro = document.getElementById("intro");

    const universe = document.getElementById("universe");

    if (!intro || !universe) return;

    intro.classList.add("leaving");

    setTimeout(() => {

        intro.style.display = "none";

        universe.classList.remove("is-hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }, 1200);

}


// Open memory room
function openRoom(roomId) {

    const room = document.getElementById("memoryRoom");

    if (!ROOM_INFO[roomId]) return;

    openMemoryContent(roomId);

    room.scrollTop = 0;

    room.classList.add("open");

    document.body.style.overflow = "hidden";

}


// Close memory room
function closeRoom() {

    const room = document.getElementById("memoryRoom");

    if (!room.classList.contains("open")) return;

    room.classList.remove("open");

    document.body.style.overflow = "";

}


// Return home
function goHome() {

    closeRoom();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// Event listeners

document.getElementById("enterButton").addEventListener(
    "click",
    enterUniverse
);


document.querySelectorAll(".destination-card").forEach(card => {

    card.addEventListener("click", () => {

        openRoom(card.dataset.room);

    });

});


document.getElementById("backButton").addEventListener(
    "click",
    closeRoom
);


document.getElementById("homeLink").addEventListener(
    "click",
    event => {

        event.preventDefault();

        goHome();

    }
);


// Escape key
document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeImageViewer();

        closeRoom();

    }

});


// Start animations
createStars();

scheduleShootingStar();


// Recreate stars when screen size changes
let resizeTimer;

window.addEventListener("resize", () => {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(createStars, 250);

});