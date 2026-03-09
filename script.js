const STORAGE_KEYS = {
  students: "cep_students",
  admins: "cep_admins",
  participants: "cep_participants",
  photos: "cep_photos",
  events: "cep_events",
  queue: "cep_registration_queue",
  photoHistory: "cep_photo_history"
};

const DEFAULT_DATA = {
  admins: [{ id: "admin-1", email: "admin@college.edu", password: "admin123", name: "Event Admin" }],
  events: [
    { id: "ev-1", title: "Innovation Expo", date: "2026-04-12", venue: "Tech Block" },
    { id: "ev-2", title: "Cultural Night", date: "2026-04-24", venue: "Main Auditorium" },
    { id: "ev-3", title: "HackSprint", date: "2026-05-02", venue: "Innovation Lab" }
  ],
  photos: [
    { id: "ph-1", url: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80", caption: "Annual Fest Highlights" },
    { id: "ph-2", url: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80", caption: "Robotics Demo Day" },
    { id: "ph-3", url: "https://images.unsplash.com/photo-1540479859555-17af45c78602?auto=format&fit=crop&w=1000&q=80", caption: "Music Club Performance" }
  ]
};

const state = {
  currentView: "viewLanding",
  currentRole: null,
  currentStudent: null,
  participantSearchTerm: ""
};

const viewIds = [
  "viewLanding",
  "viewStudentAuth",
  "viewAdminAuth",
  "viewStudentDashboard",
  "viewAdminDashboard"
];

initialize();

function initialize() {
  seedData();
  bindNavigationButtons();
  bindForms();
  bindAdminActions();
  renderAll();
  showView("viewLanding");
}

function seedData() {
  if (!read(STORAGE_KEYS.students).length) write(STORAGE_KEYS.students, []);
  if (!read(STORAGE_KEYS.participants).length) write(STORAGE_KEYS.participants, []);
  if (!read(STORAGE_KEYS.queue).length) write(STORAGE_KEYS.queue, []);
  if (!read(STORAGE_KEYS.photoHistory).length) write(STORAGE_KEYS.photoHistory, []);
  if (!read(STORAGE_KEYS.admins).length) write(STORAGE_KEYS.admins, DEFAULT_DATA.admins);
  if (!read(STORAGE_KEYS.events).length) write(STORAGE_KEYS.events, DEFAULT_DATA.events);
  if (!read(STORAGE_KEYS.photos).length) write(STORAGE_KEYS.photos, DEFAULT_DATA.photos);
}

function read(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function bindNavigationButtons() {
  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.go));
  });
}

function bindForms() {
  document.getElementById("studentRegisterForm").addEventListener("submit", handleStudentRegister);
  document.getElementById("studentLoginForm").addEventListener("submit", handleStudentLogin);
  document.getElementById("adminLoginForm").addEventListener("submit", handleAdminLogin);
  document.getElementById("eventRegistrationForm").addEventListener("submit", handleEventRegistration);
  document.getElementById("photoUploadForm").addEventListener("submit", handlePhotoUpload);
  document.getElementById("addEventForm").addEventListener("submit", handleAddEvent);
  document.getElementById("notifyForm").addEventListener("submit", handleNotify);
}

function bindAdminActions() {
  document.getElementById("sortParticipantsBtn").addEventListener("click", handleSortParticipants);
  document.getElementById("participantSearch").addEventListener("input", (event) => {
    state.participantSearchTerm = event.target.value.trim();
    renderParticipants();
  });
  document.getElementById("undoPhotoBtn").addEventListener("click", handleUndoPhotoUpload);
  document.getElementById("resetDataBtn").addEventListener("click", handleResetPortalData);
}

function showView(viewId) {
  state.currentView = viewId;
  viewIds.forEach((id) => {
    const element = document.getElementById(id);
    element.classList.toggle("active", id === viewId);
  });
  renderTopActions();
  if (viewId === "viewStudentDashboard") renderStudentDashboard();
  if (viewId === "viewAdminDashboard") renderAdminDashboard();
  if (viewId === "viewLanding") renderStats();
}

function renderTopActions() {
  const container = document.getElementById("topActions");
  const actions = [];

  if (state.currentRole) {
    actions.push(`<button class="btn btn-soft" data-nav="home">Home</button>`);
    actions.push(`<button class="btn btn-soft" data-nav="logout">Logout</button>`);
  } else {
    actions.push(`<button class="btn btn-soft" data-nav="student">Student</button>`);
    actions.push(`<button class="btn btn-soft" data-nav="admin">Admin</button>`);
  }

  container.innerHTML = actions.join("");

  container.querySelectorAll("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      const nav = button.dataset.nav;
      if (nav === "home") showView("viewLanding");
      if (nav === "student") showView("viewStudentAuth");
      if (nav === "admin") showView("viewAdminAuth");
      if (nav === "logout") logout();
    });
  });
}

function handleStudentRegister(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form).entries());

  if (!/^\d{10}$/.test(payload.phone)) {
    showToast("Phone number must have exactly 10 digits.");
    return;
  }

  const students = read(STORAGE_KEYS.students);
  const normalizedRoll = payload.roll.trim().toUpperCase();
  const duplicate = linearSearch(students, (student) => student.roll === normalizedRoll || student.email === payload.email.trim().toLowerCase());

  if (duplicate !== -1) {
    showToast("Student with this roll or email already exists.");
    return;
  }

  students.push({
    id: `stu-${Date.now()}`,
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    roll: normalizedRoll,
    phone: payload.phone,
    password: payload.password
  });

  write(STORAGE_KEYS.students, students);
  form.reset();
  renderStats();
  showToast("Student account created successfully.");
}

function handleStudentLogin(event) {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(event.currentTarget).entries());
  const roll = formData.roll.trim().toUpperCase();
  const password = formData.password;
  const students = read(STORAGE_KEYS.students);

  const sortedStudents = mergeSort(students, (a, b) => a.roll.localeCompare(b.roll));
  const studentIndex = binarySearch(sortedStudents, roll, (student) => student.roll);

  if (studentIndex === -1 || sortedStudents[studentIndex].password !== password) {
    showToast("Invalid student credentials.");
    return;
  }

  state.currentRole = "student";
  state.currentStudent = sortedStudents[studentIndex];
  event.currentTarget.reset();
  renderStudentDashboard();
  showView("viewStudentDashboard");
  showToast("Student login successful.");
}

function handleAdminLogin(event) {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(event.currentTarget).entries());
  const admins = read(STORAGE_KEYS.admins);
  const adminIndex = linearSearch(admins, (admin) => admin.email === formData.email.trim().toLowerCase() && admin.password === formData.password);

  if (adminIndex === -1) {
    showToast("Invalid admin credentials.");
    return;
  }

  state.currentRole = "admin";
  state.currentStudent = null;
  event.currentTarget.reset();
  renderAdminDashboard();
  showView("viewAdminDashboard");
  showToast("Welcome to the admin dashboard.");
}

function handleEventRegistration(event) {
  event.preventDefault();
  if (!state.currentStudent) {
    showToast("Login as a student to register.");
    return;
  }

  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const events = read(STORAGE_KEYS.events);
  const eventIndex = linearSearch(events, (evt) => evt.id === data.eventId);

  if (eventIndex === -1) {
    showToast("Selected event is unavailable.");
    return;
  }

  const selectedEvent = events[eventIndex];
  const participants = read(STORAGE_KEYS.participants);
  const duplicate = linearSearch(participants, (participant) => participant.studentId === state.currentStudent.id && participant.eventId === selectedEvent.id);

  if (duplicate !== -1) {
    showToast("You are already registered for this event.");
    return;
  }

  const queue = new Queue(read(STORAGE_KEYS.queue));
  const participantId = `pt-${Date.now()}`;
  queue.enqueue(participantId);

  const participant = {
    id: participantId,
    studentId: state.currentStudent.id,
    name: state.currentStudent.name,
    roll: state.currentStudent.roll,
    eventId: selectedEvent.id,
    eventTitle: selectedEvent.title,
    category: data.category,
    queueSlot: queue.size(),
    createdAt: new Date().toISOString()
  };

  participants.push(participant);
  write(STORAGE_KEYS.participants, participants);
  write(STORAGE_KEYS.queue, queue.toArray());

  const ticketPayload = JSON.stringify({
    participantId,
    roll: state.currentStudent.roll,
    event: selectedEvent.title,
    date: selectedEvent.date,
    category: data.category
  });

  const qrURL = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(ticketPayload)}`;
  document.getElementById("ticketBox").innerHTML = `
    <h4>QR Ticket Generated</h4>
    <p>${selectedEvent.title} | ${selectedEvent.date} | Queue Slot #${participant.queueSlot}</p>
    <img src="${qrURL}" alt="QR Ticket" />
  `;

  renderStats();
  if (state.currentRole === "admin") renderParticipants();
  showToast("Event registration successful.");
}

function handleSortParticipants() {
  const participants = read(STORAGE_KEYS.participants);
  const sorted = mergeSort(participants, (a, b) => a.name.localeCompare(b.name));
  write(STORAGE_KEYS.participants, sorted);
  renderParticipants();
  showToast("Participants sorted alphabetically.");
}

function handlePhotoUpload(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  const photos = read(STORAGE_KEYS.photos);
  const historyStack = new Stack(read(STORAGE_KEYS.photoHistory));

  const photo = {
    id: `ph-${Date.now()}`,
    url: payload.url.trim(),
    caption: payload.caption.trim()
  };

  photos.unshift(photo);
  historyStack.push(photo.id);

  write(STORAGE_KEYS.photos, photos);
  write(STORAGE_KEYS.photoHistory, historyStack.toArray());

  event.currentTarget.reset();
  renderGallery();
  showToast("Photo added to gallery.");
}

function handleUndoPhotoUpload() {
  const photos = read(STORAGE_KEYS.photos);
  const historyStack = new Stack(read(STORAGE_KEYS.photoHistory));

  if (historyStack.isEmpty()) {
    showToast("No photo uploads to undo.");
    return;
  }

  const lastPhotoId = historyStack.pop();
  const nextPhotos = photos.filter((photo) => photo.id !== lastPhotoId);

  write(STORAGE_KEYS.photos, nextPhotos);
  write(STORAGE_KEYS.photoHistory, historyStack.toArray());
  renderGallery();
  showToast("Last photo upload removed.");
}

function handleAddEvent(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  const events = read(STORAGE_KEYS.events);

  events.push({
    id: `ev-${Date.now()}`,
    title: payload.title.trim(),
    date: payload.date,
    venue: payload.venue.trim()
  });

  const sortedEvents = mergeSort(events, (a, b) => a.date.localeCompare(b.date));
  write(STORAGE_KEYS.events, sortedEvents);

  event.currentTarget.reset();
  renderEvents();
  renderStats();
  showToast("New event added.");
}

function handleResetPortalData() {
  if (state.currentRole !== "admin") {
    showToast("Only admins can perform this action.");
    return;
  }

  const confirmed = window.confirm("This will permanently clear students, participants, events, and photos. Continue?");
  if (!confirmed) return;

  write(STORAGE_KEYS.students, []);
  write(STORAGE_KEYS.participants, []);
  write(STORAGE_KEYS.photos, []);
  write(STORAGE_KEYS.events, []);
  write(STORAGE_KEYS.queue, []);
  write(STORAGE_KEYS.photoHistory, []);
  write(STORAGE_KEYS.admins, DEFAULT_DATA.admins);

  state.participantSearchTerm = "";
  document.getElementById("participantSearch").value = "";
  document.getElementById("ticketBox").innerHTML = "";

  renderAll();
  renderAdminDashboard();
  showToast("Portal data has been reset.");
}

function handleNotify(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  const students = read(STORAGE_KEYS.students);

  if (!students.length) {
    showToast("No students available for notifications.");
    return;
  }

  const recipients = students.map((student) => student.email).join(",");
  const subject = encodeURIComponent(payload.subject.trim());
  const body = encodeURIComponent(payload.message.trim());
  window.location.href = `mailto:${recipients}?subject=${subject}&body=${body}`;
  showToast("Email draft opened in your mail client.");
}

function renderAll() {
  renderTopActions();
  renderStats();
  renderEvents();
  renderGallery();
  renderParticipants();
}

function renderStudentDashboard() {
  renderEvents();
  renderGallery();
  document.getElementById("studentWelcome").textContent = state.currentStudent
    ? `Welcome, ${state.currentStudent.name}`
    : "";
}

function renderAdminDashboard() {
  renderParticipants();
  renderGallery();
}

function renderStats() {
  document.getElementById("statStudents").textContent = read(STORAGE_KEYS.students).length;
  document.getElementById("statParticipants").textContent = read(STORAGE_KEYS.participants).length;
  document.getElementById("statEvents").textContent = read(STORAGE_KEYS.events).length;
}

function renderEvents() {
  const events = mergeSort(read(STORAGE_KEYS.events), (a, b) => a.date.localeCompare(b.date));
  const cards = document.getElementById("studentEventCards");
  const select = document.getElementById("eventSelect");

  if (!events.length) {
    cards.innerHTML = "<p class=\"tiny-note\">No upcoming events. Admin can create events from the dashboard.</p>";
    select.innerHTML = "<option value=\"\" disabled selected>No events available</option>";
    return;
  }

  cards.innerHTML = events
    .map(
      (event) => `
      <article class="event-card">
        <h4>${event.title}</h4>
        <p>${event.date}</p>
        <p>${event.venue}</p>
      </article>
    `
    )
    .join("");

  select.innerHTML = events
    .map((event) => `<option value="${event.id}">${event.title} | ${event.date}</option>`)
    .join("");
}

function renderGallery() {
  const photos = read(STORAGE_KEYS.photos).slice(0, 8);
  const gallery = document.getElementById("photoGallery");

  if (!photos.length) {
    gallery.innerHTML = "<p class=\"tiny-note\">No photos uploaded yet.</p>";
    return;
  }

  gallery.innerHTML = photos
    .map(
      (photo) => `
      <article class="photo-card">
        <img src="${photo.url}" alt="${photo.caption}" />
        <p>${photo.caption}</p>
      </article>
    `
    )
    .join("");
}

function renderParticipants() {
  const participants = read(STORAGE_KEYS.participants);
  const body = document.getElementById("participantsTableBody");

  if (!participants.length) {
    body.innerHTML = "<tr><td colspan=\"5\">No participants yet.</td></tr>";
    return;
  }

  let filtered = participants;

  if (state.participantSearchTerm) {
    const searchTerm = state.participantSearchTerm.toUpperCase();
    const foundIndex = linearSearch(participants, (participant) => participant.roll.includes(searchTerm));
    filtered = foundIndex === -1 ? [] : participants.filter((participant) => participant.roll.includes(searchTerm));
  }

  if (!filtered.length) {
    body.innerHTML = "<tr><td colspan=\"5\">No matching participant found.</td></tr>";
    return;
  }

  body.innerHTML = filtered
    .map(
      (participant) => `
      <tr>
        <td>${participant.name}</td>
        <td>${participant.roll}</td>
        <td>${participant.eventTitle}</td>
        <td>${participant.category}</td>
        <td>#${participant.queueSlot}</td>
      </tr>
    `
    )
    .join("");
}

function logout() {
  state.currentRole = null;
  state.currentStudent = null;
  state.participantSearchTerm = "";
  document.getElementById("ticketBox").innerHTML = "";
  document.getElementById("participantSearch").value = "";
  showView("viewLanding");
  showToast("You have logged out.");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}
