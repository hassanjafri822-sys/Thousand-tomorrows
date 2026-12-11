/* =========================================
   A THOUSAND TOMORROWS
   Memory room system
========================================= */

const STORAGE_KEY = "thousandTomorrowsRooms_v2";

let activeRoom = null;


// Room information
const ROOM_INFO = {

    "first-message": {
        title: "Where it began",
        description: "One little message. A beginning neither of us knew would matter so much.",
        label: "20 DECEMBER 2025",
        number: "NO. 01"
    },

    "anniversary": {
        title: "The day we became us",
        description: "The day a friendship became something a little more beautiful.",
        label: "31 JULY 2026",
        number: "NO. 02"
    },

    "birthday": {
        title: "Your day",
        description: "A little corner of this universe, dedicated entirely to you.",
        label: "15 JANUARY",
        number: "NO. 03"
    }

};


// Read saved data
function getAllRooms() {

    try {
        return JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        ) || {};

    } catch (error) {

        console.error("Could not read saved memories:", error);

        return {};
    }

}


// Save all rooms
function saveAllRooms(data) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );

        return true;

    } catch (error) {

        console.error("Could not save memories:", error);

        return false;
    }

}


// Get current room data
function getRoomData() {

    const allRooms = getAllRooms();

    if (!allRooms[activeRoom]) {

        allRooms[activeRoom] = {
            letter: "",
            letters: [],
            memories: [],
            photos: []
        };

    }

    const data = allRooms[activeRoom];

    if (!Array.isArray(data.letters)) {
        data.letters = [];
    }

    // Preserve an older saved letter during migration.
    if (typeof data.letter === "string" && data.letter.trim()) {

        if (data.letters.length === 0) {

            data.letters.push({
                id: "legacy-" + Date.now(),
                title: "A letter to remember",
                text: data.letter,
                date: "Previously saved"
            });

        }

        data.letter = "";

    }

    saveAllRooms(allRooms);

    return data;

}

// Save current room data
function saveRoomData(roomData) {

    const allRooms = getAllRooms();

    allRooms[activeRoom] = roomData;

    return saveAllRooms(allRooms);

}


// Open a memory room
function openMemoryContent(roomId) {

    activeRoom = roomId;

    const room = ROOM_INFO[roomId];

    if (!room) return;

    document.getElementById("roomTitle").textContent =
        room.title;

    document.getElementById("roomDescription").textContent =
        room.description;

    document.getElementById("roomLabel").textContent =
        room.label;

    document.getElementById("roomNumber").textContent =
        room.number;

    document.getElementById("letterDate").textContent =
        room.label;

    document.getElementById("letterInput").value = "";
document.getElementById("letterTitle").value = "";

updateMailboxCount();

    document.getElementById("memoryInput").value = "";

    document.getElementById("letterStatus").textContent = "";

    renderMemories();

    renderPhotos();

}


// Save letter
// Save a new letter
function saveLetter() {

    if (!activeRoom) return;

    const titleInput = document.getElementById("letterTitle");
    const letterInput = document.getElementById("letterInput");
    const status = document.getElementById("letterStatus");

    const title = titleInput.value.trim();
    const text = letterInput.value.trim();

    if (!title) {

        titleInput.focus();
        status.textContent = "Give your letter a little title first. ✧";
        return;

    }

    if (!text) {

        letterInput.focus();
        status.textContent = "Write a few words before saving.";
        return;

    }

    const data = getRoomData();

    const letter = {

        id: (window.crypto && typeof crypto.randomUUID === "function")
            ? crypto.randomUUID()
            : Date.now().toString() + Math.random().toString(16).slice(2),

        title: title,
        text: text,

        date: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        })

    };

    data.letters.unshift(letter);

    if (saveRoomData(data)) {

        titleInput.value = "";
        letterInput.value = "";

        status.textContent = "Your letter has found its place. ✧";

        updateMailboxCount();
        renderSavedLetters();

    } else {

        data.letters.shift();

        status.textContent = "Storage is full. Try removing some photographs.";

    }

}

// Open mailbox
function openMailbox() {

    const overlay = document.getElementById("mailboxOverlay");

    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");

    document.getElementById("mailboxListView").classList.remove("is-hidden");
    document.getElementById("mailboxReader").classList.add("is-hidden");

    renderSavedLetters();

}


// Close mailbox
function closeMailbox() {

    const overlay = document.getElementById("mailboxOverlay");

    overlay.classList.remove("show");
    overlay.setAttribute("aria-hidden", "true");

}


// Update mailbox counter
function updateMailboxCount() {

    if (!activeRoom) return;

    const data = getRoomData();

    document.getElementById("mailboxCount").textContent =
        data.letters.length;

}


// Display saved letters
function renderSavedLetters() {

    const container = document.getElementById("savedLettersList");

    if (!container || !activeRoom) return;

    const data = getRoomData();

    container.innerHTML = "";

    if (data.letters.length === 0) {

        container.innerHTML = `
            <div class="empty-mailbox">
                <span>✉</span>
                <p>Not a single letter yet...</p>
                <small>Perhaps the first one is waiting to be written.</small>
            </div>
        `;

        return;

    }

    data.letters.forEach(letter => {

        const button = document.createElement("button");

        button.className = "saved-letter-card";

        button.innerHTML = `
            <span class="saved-letter-icon">✉</span>

            <span class="saved-letter-info">
                <strong></strong>
                <small></small>
            </span>

            <span class="saved-letter-arrow">↗</span>
        `;

        button.querySelector("strong").textContent = letter.title;
        button.querySelector("small").textContent = letter.date;

        button.addEventListener("click", () => {
            openSavedLetter(letter.id);
        });

        container.appendChild(button);

    });

    updateMailboxCount();

}


// Open an individual letter
function openSavedLetter(id) {

    const data = getRoomData();

    const letter = data.letters.find(item => item.id === id);

    if (!letter) return;

    document.getElementById("mailboxListView").classList.add("is-hidden");
    document.getElementById("mailboxReader").classList.remove("is-hidden");

    document.getElementById("openedLetterTitle").textContent = letter.title;

    document.getElementById("openedLetterDate").textContent = letter.date;

    document.getElementById("openedLetterText").textContent = letter.text;

    document.getElementById("deleteSavedLetter").dataset.letterId = id;

}


// Return to mailbox list
function backToMailbox() {

    document.getElementById("mailboxReader").classList.add("is-hidden");

    document.getElementById("mailboxListView").classList.remove("is-hidden");

    renderSavedLetters();

}


// Delete a saved letter
function deleteSavedLetter() {

    const id = document.getElementById("deleteSavedLetter").dataset.letterId;

    if (!id) return;

    const data = getRoomData();

    data.letters = data.letters.filter(letter => letter.id !== id);

    if (saveRoomData(data)) {

        backToMailbox();
        updateMailboxCount();

    }

}


// Add memory
function addMemory() {

    if (!activeRoom) return;

    const input = document.getElementById("memoryInput");

    const text = input.value.trim();

    if (!text) return;

    const data = getRoomData();

    const memory = {

        id: (window.crypto && typeof crypto.randomUUID === "function")
            ? crypto.randomUUID()
            : Date.now().toString() + Math.random().toString(16).slice(2),

        text: text,

        date: new Date().toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        )

    };

    data.memories.unshift(memory);

    if (!saveRoomData(data)) {

        data.memories.shift();

        alert("Storage is full. Try removing some photographs.");

        return;
    }

    input.value = "";

    renderMemories();

}


// Render memories
function renderMemories() {

    const container = document.getElementById("memoryList");

    if (!container || !activeRoom) return;

    const data = getRoomData();

    container.innerHTML = "";

    if (!data.memories.length) {

        container.innerHTML = `
            <p style="
                text-align:center;
                color:#958a77;
                font-family:serif;
                font-style:italic;
                padding:20px;
            ">
                No memories tucked away here... yet.
            </p>
        `;

        return;
    }


    data.memories.forEach(memory => {

        const item = document.createElement("article");

        item.className = "memory-item";


        const paragraph = document.createElement("p");

        paragraph.textContent = memory.text;


        const date = document.createElement("small");

        date.textContent = memory.date;


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-memory";

        deleteButton.textContent = "×";

        deleteButton.setAttribute("aria-label", "Delete memory");

        deleteButton.addEventListener("click", () => {

            deleteMemory(memory.id);

        });


        item.appendChild(paragraph);

        item.appendChild(date);

        item.appendChild(deleteButton);

        container.appendChild(item);

    });

}


// Delete memory
function deleteMemory(id) {

    const data = getRoomData();

    data.memories = data.memories.filter(
        memory => memory.id !== id
    );

    saveRoomData(data);

    renderMemories();

}


// Upload photographs
async function uploadPhotos(event) {

    if (!activeRoom) return;

    const files = Array.from(event.target.files || []);

    const data = getRoomData();

    for (const file of files) {

        if (!file.type.startsWith("image/")) continue;

        // Maximum image size: 1.2 MB
        if (file.size > 1.2 * 1024 * 1024) {

            alert(
                `${file.name} is too large. Please choose an image under 1.2 MB.`
            );

            continue;
        }

        try {

            const imageData = await readImage(file);

            data.photos.push({

                id: Date.now().toString() + Math.random().toString(16).slice(2),

                image: imageData,

                name: file.name

            });

        } catch (error) {

            alert("Could not load " + file.name);

        }

    }


    if (!saveRoomData(data)) {

        alert(
            "Your browser storage is full. Try removing some old photographs."
        );

        // Reload the saved version if storage failed
        renderPhotos();

        event.target.value = "";

        return;
    }

    renderPhotos();

    event.target.value = "";

}


// Convert image to Base64
function readImage(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = reject;

        reader.readAsDataURL(file);

    });

}


// Render photographs
function renderPhotos() {

    const gallery = document.getElementById("photoGallery");

    if (!gallery || !activeRoom) return;

    const data = getRoomData();

    gallery.innerHTML = "";


    data.photos.forEach((photo, index) => {

        const polaroid = document.createElement("div");

        polaroid.className = "polaroid";

        polaroid.style.setProperty(
            "--rotation",
            `${(index % 3 - 1) * 3}deg`
        );

        polaroid.style.setProperty(
            "--photo-delay",
             `${index * 0.12}s`
        );


        const image = document.createElement("img");

        image.src = photo.image;

        image.alt = photo.name || "Saved memory";

        image.addEventListener("click", () => {

            openImageViewer(photo.image);

        });


        const caption = document.createElement("div");

        caption.className = "polaroid-caption";

        caption.textContent = "a little moment";


        const removeButton = document.createElement("button");

        removeButton.className = "remove-photo";

        removeButton.textContent = "×";

        removeButton.setAttribute("aria-label", "Remove photograph");

        removeButton.addEventListener("click", () => {

            removePhoto(photo.id);

        });


        polaroid.appendChild(image);

        polaroid.appendChild(caption);

        polaroid.appendChild(removeButton);

        gallery.appendChild(polaroid);

    });

}


// Remove photograph
function removePhoto(id) {

    const data = getRoomData();

    data.photos = data.photos.filter(
        photo => photo.id !== id
    );

    saveRoomData(data);

    renderPhotos();

}


// Open image viewer
function openImageViewer(image) {

    const viewer = document.getElementById("imageViewer");

    const viewerImage = document.getElementById("viewerImage");

    viewerImage.src = image;

    viewer.classList.add("show");

}


// Close image viewer
function closeImageViewer() {

    const viewer = document.getElementById("imageViewer");

    viewer.classList.remove("show");

    document.getElementById("viewerImage").src = "";

}


// Event listeners
document.getElementById("saveLetter").addEventListener(
    "click",
    saveLetter
);

document.getElementById("addMemory").addEventListener(
    "click",
    addMemory
);

document.getElementById("photoInput").addEventListener(
    "change",
    uploadPhotos
);

document.getElementById("closeViewer").addEventListener(
    "click",
    closeImageViewer
);

document.getElementById("imageViewer").addEventListener(
    "click",
    event => {

        if (event.target.id === "imageViewer") {
            closeImageViewer();
        }

    }
);

// Mailbox event listeners

document.getElementById("openMailbox").addEventListener(
    "click",
    openMailbox
);

document.getElementById("closeMailbox").addEventListener(
    "click",
    closeMailbox
);

document.getElementById("backToMailbox").addEventListener(
    "click",
    backToMailbox
);

document.getElementById("deleteSavedLetter").addEventListener(
    "click",
    deleteSavedLetter
);

document.getElementById("mailboxOverlay").addEventListener(
    "click",
    event => {

        if (event.target.id === "mailboxOverlay") {
            closeMailbox();
        }

    }
);