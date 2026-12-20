// ===== عناصر الصفحة =====
var fullNameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreviewElm = document.querySelector(".contact-photo-preview");

var searchInput = document.getElementById("searchInput");
var addContactBtn = document.getElementById("addContactBtn");
var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var modalTitleElm = document.getElementById("addContactModalLabel");

var rowDataElm = document.getElementById("rowData");
var favoritesListElm = document.getElementById("favoritesList");
var emergencyListElm = document.getElementById("emergencyList");
var totalContactsElm = document.getElementById("totalContacts");
var favoritesCountElm = document.getElementById("favoritesCount");
var emergencyCountElm = document.getElementById("emergencyCount");
var contactsCountElm = document.getElementById("contactsCount");

var contactModal = new bootstrap.Modal(document.getElementById("addContactModal"));

// ===== البيانات =====
var contacts = [];
if (localStorage.getItem("contacts") != null) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
}

var colors = ["#6366f1", "#3b82f6", "#10b981", "#f97316", "#ec4899", "#ef4444", "#eab308"];
var currentIndex = -1; // -1 يعني Add
var currentPhoto = ""; // الصورة اللي اتختارت (base64)

displayContacts();

// ===== Validation =====
var nameRegex = /^[A-Za-z\u0600-\u06FF ]{2,30}$/;
var phoneRegex = /^(002|\+2)?01[0125][0-9]{8}$/;
var emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function setValidState(input, isValid) {
  if (isValid) {
    input.classList.add("is-valid");
    input.classList.remove("is-invalid");
  } else {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
  }
  return isValid;
}

function validateName() {
  return setValidState(fullNameInput, nameRegex.test(fullNameInput.value.trim()));
}
function validatePhone() {
  return setValidState(phoneInput, phoneRegex.test(phoneInput.value.trim()));
}
function validateEmail() {
  // الإيميل اختياري: لو فاضي مفيش مشكلة
  if (emailInput.value.trim() == "") {
    emailInput.classList.remove("is-valid", "is-invalid");
    return true;
  }
  return setValidState(emailInput, emailRegex.test(emailInput.value.trim()));
}

fullNameInput.addEventListener("input", validateName);
phoneInput.addEventListener("input", validatePhone);
emailInput.addEventListener("input", validateEmail);

// ===== الفورم =====
function clearForm() {
  fullNameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  isFavoriteInput.checked = false;
  isEmergencyInput.checked = false;
  photoInput.value = "";
  currentPhoto = "";
  showPhotoPreview();
  fullNameInput.classList.remove("is-valid", "is-invalid");
  phoneInput.classList.remove("is-valid", "is-invalid");
  emailInput.classList.remove("is-valid", "is-invalid");
}

function showPhotoPreview() {
  if (currentPhoto == "") {
    photoPreviewElm.innerHTML = `<i class="fas fa-user"></i>`;
  } else {
    photoPreviewElm.innerHTML = `<img src="${currentPhoto}" alt="Contact photo" />`;
  }
}

function setFormMode(mode) {
  if (mode == "update") {
    saveBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");
    modalTitleElm.textContent = "Edit Contact";
  } else {
    saveBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
    modalTitleElm.textContent = "Add New Contact";
  }
}

// الصورة: بنقراها كـ base64 عشان تتحفظ في الـ LocalStorage
photoInput.addEventListener("change", function () {
  var file = photoInput.files[0];
  if (!file) {
    return;
  }
  if (file.size > 300 * 1024) {
    Swal.fire({ icon: "warning", title: "Image too large", text: "Please choose an image under 300KB." });
    photoInput.value = "";
    return;
  }
  var reader = new FileReader();
  reader.onload = function () {
    currentPhoto = reader.result;
    showPhotoPreview();
  };
  reader.readAsDataURL(file);
});

// زرار Add Contact (الـ Bootstrap هو اللي بيفتح الـ modal)
addContactBtn.addEventListener("click", function () {
  currentIndex = -1;
  clearForm();
  setFormMode("add");
});

// ===== Add =====
function getFormContact() {
  var group = groupInput.value;
  if (group == "") {
    group = "other";
  }
  return {
    name: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: group,
    notes: notesInput.value.trim(),
    photo: currentPhoto,
    fav: isFavoriteInput.checked,
    emergency: isEmergencyInput.checked,
  };
}

function isFormValid() {
  var okName = validateName();
  var okPhone = validatePhone();
  var okEmail = validateEmail();
  if (!okName || !okPhone || !okEmail) {
    return false;
  }
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].phone == phoneInput.value.trim() && i != currentIndex) {
      Swal.fire({ icon: "error", title: "Duplicate phone", text: "This phone number already exists." });
      return false;
    }
  }
  return true;
}

saveBtn.addEventListener("click", function () {
  if (!isFormValid()) {
    return;
  }
  var contact = getFormContact();
  contact.color = colors[Math.floor(Math.random() * colors.length)];
  contacts.push(contact);
  saveToStorage();
  displayContacts();
  contactModal.hide();
  Swal.fire({ icon: "success", title: "Contact added successfully", timer: 1500, showConfirmButton: false });
});

// ===== Update =====
function openEditModal(index) {
  currentIndex = index;
  clearForm();
  var c = contacts[index];
  fullNameInput.value = c.name;
  phoneInput.value = c.phone;
  emailInput.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  isFavoriteInput.checked = c.fav;
  isEmergencyInput.checked = c.emergency;
  currentPhoto = c.photo;
  showPhotoPreview();
  setFormMode("update");
  contactModal.show();
}

updateBtn.addEventListener("click", function () {
  if (!isFormValid()) {
    return;
  }
  var contact = getFormContact();
  contact.color = contacts[currentIndex].color; // نحافظ على نفس اللون
  contacts[currentIndex] = contact;
  saveToStorage();
  displayContacts();
  contactModal.hide();
  Swal.fire({ icon: "success", title: "Contact updated successfully", timer: 1500, showConfirmButton: false });
});

// ===== Delete (بتأكيد) =====
function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "Do you really want to delete " + contacts[index].name + "?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    confirmButtonText: "Yes, delete it",
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      saveToStorage();
      displayContacts();
      Swal.fire({ icon: "success", title: "Deleted", timer: 1200, showConfirmButton: false });
    }
  });
}

// ===== Favorite / Emergency =====
function toggleFavorite(index) {
  contacts[index].fav = !contacts[index].fav;
  saveToStorage();
  displayContacts();
}

function toggleEmergency(index) {
  contacts[index].emergency = !contacts[index].emergency;
  saveToStorage();
  displayContacts();
}

// ===== Search (name / phone / email) =====
searchInput.addEventListener("input", displayContacts);

function matchesSearch(contact, term) {
  return (
    contact.name.toLowerCase().includes(term) ||
    contact.phone.includes(term) ||
    contact.email.toLowerCase().includes(term)
  );
}

// ===== Helpers =====
function getInitials(name) {
  var words = name.split(" ");
  var initials = words[0].charAt(0);
  if (words.length > 1) {
    initials += words[1].charAt(0);
  } else {
    initials += words[0].charAt(1);
  }
  return initials.toUpperCase();
}

function cleanText(text) {
  return text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getAvatarContent(c) {
  if (c.photo != "") {
    return `<img src="${c.photo}" alt="${c.name}" />`;
  }
  return getInitials(c.name);
}

// ===== عرض الكروت =====
function displayContacts() {
  var term = searchInput.value.toLowerCase().trim();
  var cartona = "";
  var favCartona = "";
  var emergencyCartona = "";
  var favCount = 0;
  var emergencyCount = 0;
  var shownCount = 0;

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];

    // السايد بار (مش بيتأثر بالبحث)
    var sideHTML = `
      <div class="sidebar-contact-card">
        <div class="sidebar-contact-avatar" style="background: ${c.color}">${getAvatarContent(c)}</div>
        <div class="sidebar-contact-info">
          <h5>${c.name}</h5>
          <p>${c.phone}</p>
        </div>
        <a class="sidebar-call-btn CALLCLASS" href="tel:${c.phone}" title="Call"><i class="fas fa-phone"></i></a>
      </div>`;
    if (c.fav) {
      favCount++;
      favCartona += sideHTML.replace("CALLCLASS", "favorites-call");
    }
    if (c.emergency) {
      emergencyCount++;
      emergencyCartona += sideHTML.replace("CALLCLASS", "emergency-call");
    }

    // الكروت الرئيسية (بتتفلتر بالبحث)
    if (!matchesSearch(c, term)) {
      continue;
    }
    shownCount++;

    var avatarClasses = "contact-avatar";
    if (c.fav) {
      avatarClasses += " favorite";
    }
    if (c.emergency) {
      avatarClasses += " emergency";
    }

    var emailRow = "";
    var emailBtn = "";
    if (c.email != "") {
      emailRow = `<div class="contact-detail email"><i class="fas fa-envelope"></i><span>${c.email}</span></div>`;
      emailBtn = `<a class="contact-action email" href="mailto:${c.email}" title="Email"><i class="fas fa-envelope"></i></a>`;
    }
    var addressRow = "";
    if (c.address != "") {
      addressRow = `<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>${cleanText(c.address)}</span></div>`;
    }

    var groupName = c.group.charAt(0).toUpperCase() + c.group.substring(1);
    var emergencyTag = "";
    if (c.emergency) {
      emergencyTag = `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`;
    }

    cartona += `
      <div class="col-md-6">
        <div class="contact-card">
          <div class="contact-header">
            <div class="${avatarClasses}" style="background: ${c.color}">${getAvatarContent(c)}</div>
            <div class="contact-info"><h4>${c.name}</h4></div>
          </div>
          <div class="contact-details">
            <div class="contact-detail phone"><i class="fas fa-phone"></i><span>${c.phone}</span></div>
            ${emailRow}
            ${addressRow}
          </div>
          <div class="contact-tags">
            <span class="tag ${c.group}">${groupName}</span>
            ${emergencyTag}
          </div>
          <div class="contact-actions">
            <a class="contact-action call" href="tel:${c.phone}" title="Call"><i class="fas fa-phone"></i></a>
            ${emailBtn}
            <button class="contact-action favorite ${c.fav ? "active" : ""}" onclick="toggleFavorite(${i})" title="Favorite">
              <i class="${c.fav ? "fas" : "far"} fa-star"></i>
            </button>
            <button class="contact-action emergency ${c.emergency ? "active" : ""}" onclick="toggleEmergency(${i})" title="Emergency">
              <i class="${c.emergency ? "fas" : "far"} fa-heart"></i>
            </button>
            <button class="contact-action" onclick="openEditModal(${i})" title="Edit"><i class="fas fa-edit"></i></button>
            <button class="contact-action delete" onclick="deleteContact(${i})" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>`;
  }

  if (cartona == "") {
    cartona = `<p class="alert alert-danger text-center">No contacts found</p>`;
  }
  if (favCartona == "") {
    favCartona = `<p class="empty-state">No favorites yet</p>`;
  }
  if (emergencyCartona == "") {
    emergencyCartona = `<p class="empty-state">No emergency contacts yet</p>`;
  }

  rowDataElm.innerHTML = cartona;
  favoritesListElm.innerHTML = favCartona;
  emergencyListElm.innerHTML = emergencyCartona;
  totalContactsElm.textContent = contacts.length;
  favoritesCountElm.textContent = favCount;
  emergencyCountElm.textContent = emergencyCount;
  contactsCountElm.textContent = contacts.length;
}

function saveToStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}
