// DOM Elements
const addBtn = document.querySelector(".b1");
const delBtn = document.querySelector(".b2");
const modal = document.getElementById("modal");
const notesContainer = document.getElementById("notesContainer");
const textarea = document.querySelector(".modal-input");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const priorities = document.querySelectorAll(".priority");
const colorBoxes = document.querySelectorAll(".color-box");

let chosenPriority = 3;
let deleteMode = false;
let notes = JSON.parse(localStorage.getItem("playfulNotes")) || [];
let filteredColor = null;

// Load Notes on Start
renderNotes();

// Color Filter
colorBoxes.forEach((box, idx) => {
    box.addEventListener("click", () => {
        if (filteredColor === idx) {
            filteredColor = null;
            document.body.style.background = "linear-gradient(135deg, #ffeef8 0%, #e0f7fa 100%)";
        } else {
            filteredColor = idx;
            const colors = ["#ffeef8", "#e0f7fa", "#f8fff9", "#f0f0f0"];
            document.body.style.background = colors[idx];
        }
        renderNotes();
        resetColorBoxes();
        if (filteredColor !== null) box.style.background = "#fff";
    });
});

function resetColorBoxes() {
    colorBoxes.forEach(b => b.style.background = "rgba(255,255,255,0.3)");
}

// Add Button
addBtn.addEventListener("click", () => {
    modal.style.display = "flex";
    textarea.value = "";
    textarea.focus();
    resetPriorities();
    chosenPriority = 3;
    priorities[chosenPriority].classList.add("selected");
});

// Cancel Button
cancelBtn.addEventListener("click", () => {
    modal.style.display = "none";
});

// Save Button
saveBtn.addEventListener("click", addNote);

// Enter Key
textarea.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && textarea.value.trim()) {
        e.preventDefault();
        addNote();
    }
});

function addNote() {
    const text = textarea.value.trim();
    if (!text) return;

    const note = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        text,
        color: chosenPriority,
        timestamp: new Date().toISOString()
    };

    notes.push(note);
    saveToLocalStorage();
    renderNotes();
    modal.style.display = "none";

    // Confetti!
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
    });
}

// Delete Mode Toggle
delBtn.addEventListener("click", () => {
    deleteMode = !deleteMode;
    delBtn.style.background = deleteMode ? "#ff6b6b" : "rgba(255,255,255,0.3)";
    delBtn.querySelector("i").style.color = deleteMode ? "white" : "#555";
    renderNotes();
});

// Priority Selection
priorities.forEach((p, i) => {
    p.addEventListener("click", () => {
        resetPriorities();
        chosenPriority = i;
        p.classList.add("selected");
    });
});

function resetPriorities() {
    priorities.forEach(p => p.classList.remove("selected"));
}

// Render Notes
function renderNotes() {
    notesContainer.innerHTML = "";
    const filtered = filteredColor === null ? notes : notes.filter(n => n.color === filteredColor);

    filtered.forEach(note => {
        const noteEl = document.createElement("div");
        noteEl.className = "note-node";
        noteEl.innerHTML = `
            <div class="note-color" style="background: ${getColor(note.color)}"></div>
            <p class="note-uid">#${note.id.slice(-6)}</p>
            <p class="note-content">${note.text.replace(/\n/g, "<br>")}</p>
            <div class="note-actions">
                <button onclick="editNote('${note.id}')"><i class="fas fa-edit"></i></button>
                <button onclick="deleteNote('${note.id}')"><i class="fas fa-trash"></i></button>
            </div>
        `;

        // Click on color to cycle
        noteEl.querySelector(".note-color").addEventListener("click", (e) => {
            e.stopPropagation();
            note.color = (note.color + 1) % 4;
            saveToLocalStorage();
            renderNotes();
        });

        // Delete on click if delete mode
        if (deleteMode) {
            noteEl.style.cursor = "pointer";
            noteEl.addEventListener("click", () => deleteNote(note.id));
        }

        notesContainer.appendChild(noteEl);
    });
}

// Edit Note
window.editNote = function(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    textarea.value = note.text;
    chosenPriority = note.color;
    modal.style.display = "flex";
    resetPriorities();
    priorities[chosenPriority].classList.add("selected");

    // Remove old, will re-add on save
    notes = notes.filter(n => n.id !== id);
};

// Delete Note
window.deleteNote = function(id) {
    notes = notes.filter(n => n.id !== id);
    saveToLocalStorage();
    renderNotes();
};

// Save to LocalStorage
function saveToLocalStorage() {
    localStorage.setItem("playfulNotes", JSON.stringify(notes));
}

// Helper
function getColor(idx) {
    const colors = ["#ff9ec2", "#7ec8e3", "#a8e6cf", "#4a4a4a"];
    return colors[idx];
}

// Close modal on outside click
window.addEventListener("click", e => {
    if (e.target === modal) modal.style.display = "none";
});