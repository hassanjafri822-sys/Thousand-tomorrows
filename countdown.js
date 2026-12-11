const RELATIONSHIP_START = new Date(2026, 6, 31);

const COUNTDOWN_DATES = {
    "first-message": { month: 11, day: 20 },
    "anniversary": { month: 6, day: 31 },
    "birthday": { month: 0, day: 15 }
};

function nextOccurrence(month, day) {
    const now = new Date();

    let target = new Date(
        now.getFullYear(),
        month,
        day,
        0, 0, 0
    );

    if (target <= now) {
        target = new Date(
            now.getFullYear() + 1,
            month,
            day,
            0, 0, 0
        );
    }

    return target;
}

function formatCountdown(target) {
    const now = new Date();
    const difference = target.getTime() - now.getTime();

    if (difference <= 0) {
        return "00d : 00h : 00m : 00s";
    }

    const totalSeconds = Math.floor(difference / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${String(days).padStart(2, "0")}d : ${String(hours).padStart(2, "0")}h : ${String(minutes).padStart(2, "0")}m : ${String(seconds).padStart(2, "0")}s`;
}

function updateCountdowns() {
    Object.entries(COUNTDOWN_DATES).forEach(([id, date]) => {
        const element = document.getElementById(
            id === "first-message"
                ? "messageCountdown"
                : id === "anniversary"
                ? "anniversaryCountdown"
                : "birthdayCountdown"
        );

        if (!element) return;

        const target = nextOccurrence(date.month, date.day);

        element.textContent = formatCountdown(target);
    });
}

function updateTogetherCounter() {
    const now = new Date();

    let months =
        (now.getFullYear() - RELATIONSHIP_START.getFullYear()) * 12 +
        (now.getMonth() - RELATIONSHIP_START.getMonth());

    let days = now.getDate() - RELATIONSHIP_START.getDate();

    if (days < 0) {
        months--;

        const previousMonth = new Date(
            now.getFullYear(),
            now.getMonth(),
            0
        );

        days += previousMonth.getDate();
    }

    document.getElementById("monthsTogether").textContent =
        Math.max(0, months);

    document.getElementById("daysTogether").textContent =
        Math.max(0, days);
}

function updateDateLabel() {
    const dateElement = document.getElementById("letterDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );
    }
}

function refreshTimeElements() {
    updateCountdowns();
    updateTogetherCounter();
    updateDateLabel();
}

// Update immediately, then every second
refreshTimeElements();

setInterval(() => {
    updateCountdowns();
    updateTogetherCounter();
}, 1000);