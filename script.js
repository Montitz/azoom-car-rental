// =======================
// LOGIN PROTECTION
// =======================

// Protect booking page only
if (window.location.pathname.includes("booking.html")) {
  if (!sessionStorage.getItem("loggedIn")) {
    sessionStorage.setItem("redirectAfterLogin", "booking.html");
    window.location.href = "login.html";
  }
}


// =======================
// LOGIN / LOGOUT UI
// =======================
document.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn = sessionStorage.getItem("loggedIn") === "true";

  const loginLink = document.getElementById("loginLink");
  const signupLink = document.getElementById("signupLink");
  const logoutLink = document.getElementById("logoutLink");

  if (loginLink && signupLink && logoutLink) {
    loginLink.style.display = isLoggedIn ? "none" : "inline";
    signupLink.style.display = isLoggedIn ? "none" : "inline";
    logoutLink.style.display = isLoggedIn ? "inline" : "none";
  }

  const bookingsDropdown = document.getElementById('bookingsDropdown');
  const bookingsBtn = document.getElementById('bookingsBtn');
  const bookingsListDropdown = document.getElementById('bookingsListDropdown');

  if (bookingsDropdown && bookingsBtn && bookingsListDropdown) {
    const allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');

    if (isLoggedIn) {
      bookingsDropdown.style.display = 'inline-block';

      let html = '';
      if (allBookings.length === 0) {
        html = `<p class="empty-booking">No current bookings.</p>`;
      } else {
        const current = allBookings[0]; // show only the first/current booking
        html = `
          <div class="booking-item" id="currentBookingItem">
            <strong>${current.car}</strong><br>
            Pickup: ${current.branch}<br>
            Period: ${current.period}<br>
            Total: ${current.cost}<br>
          </div>
        `;

        // Make the booking clickable to open bookings-record.html
        setTimeout(() => {
          const bookingItem = document.getElementById('currentBookingItem');
          if (bookingItem) {
            bookingItem.style.cursor = 'pointer';
            bookingItem.addEventListener('click', () => {
              window.location.href = "bookings-record.html";
            });
          }
        }, 0);
      }

      bookingsListDropdown.innerHTML = html;

      bookingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        bookingsListDropdown.classList.toggle('show');
      });

      document.addEventListener('click', (e) => {
        if (!bookingsDropdown.contains(e.target)) {
          bookingsListDropdown.classList.remove('show');
        }
      });
    } else {
      bookingsDropdown.style.display = 'none';
    }
  }
});

// ============================
// RETURN PROCESSING (GLOBAL)
// ============================

function processReturn(index) {
  let allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');

  if (!allBookings[index]) return;

  if (!confirm(`Return ${allBookings[index].car}?`)) return;

  allBookings.splice(index, 1);
  sessionStorage.setItem('allBookings', JSON.stringify(allBookings));

  location.reload();
}

// ============================
// DROPDOWN TOGGLE (GLOBAL)
// ============================

function toggleBookingsDropdown(show) {
  const dropdown = document.getElementById('bookingsListDropdown');
  if (!dropdown) return;
  dropdown.classList.toggle('show', show);
}



  const carCategory = document.getElementById("carCategory");
  const carSelect   = document.getElementById("car");


  // =======================
  // Event listeners for dropdowns
  // =======================
  if (carCategory) {
    carCategory.addEventListener("change", updateCarOptions);
  }

  if (carSelect) {
    carSelect.addEventListener("change", updateRates);
  }


  // =======================
  // Pre-select car if coming from car page
  // =======================
  document.addEventListener("DOMContentLoaded", () => {
  const selectedCar = sessionStorage.getItem("selectedCar");

  if (selectedCar && carCategory && carSelect) {
    if (carOptions.economy.includes(selectedCar)) {
      carCategory.value = "economy";
    } else {
      carCategory.value = "premium";
    }

    updateCarOptions();       // populates dropdown
    carSelect.value = selectedCar; // select correct car
    updateRates();            // update rates immediately
    sessionStorage.removeItem("selectedCar");
  } else if (carCategory && carSelect) {
    updateCarOptions(); // normal load → defaults
    updateRates();
  }
});


// =======================
// BOOK BUTTON (CAR PAGE)
// =======================

function bookCar(button) {
  const carName = button.dataset.car;
  sessionStorage.setItem("selectedCar", carName);

  if (sessionStorage.getItem("loggedIn")) {
    window.location.href = "../booking.html";
  } else {
    sessionStorage.setItem("redirectAfterLogin", "booking.html");
    window.location.href = "../login.html";
  }
}

function goBook() {
  if (sessionStorage.getItem("loggedIn")) {
    window.location.href = "booking.html";
  } else {
    sessionStorage.setItem("redirectAfterLogin", "booking.html");
    window.location.href = "login.html";
  }
}


// =======================
// LOGIN HANDLER
// =======================

function loginCheck() {
  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;

  if (user === "admin" && pass === "1234") {
    sessionStorage.setItem("loggedIn", "true");

    const redirect = sessionStorage.getItem("redirectAfterLogin");
    sessionStorage.removeItem("redirectAfterLogin");

    window.location.href = redirect || "index.html";
  } else {
    alert("Invalid username or password");
  }

  return false;
}


// =======================
// LOGOUT
// =======================

function logout() {
  sessionStorage.removeItem("loggedIn");
  window.location.href = "index.html";
}


// =======================
// CAR DROPDOWN SYSTEM
// =======================

const carOptions = {
  economy: ["Hyundai Ioniq 6", "BYD Atto 3", "Nissan Leaf"],
  premium: ["Tesla Model 3", "BMW i4", "Mercedes EQE"]
};

function updateCarOptions() {
  const category = document.getElementById("carCategory");
  const carSelect = document.getElementById("car");

  if (!category || !carSelect) return;

  carSelect.innerHTML = "";

  carOptions[category.value].forEach(car => {
    const option = document.createElement("option");
    option.textContent = car;
    option.value = car;
    carSelect.appendChild(option);
  });

  //Select first car by default
  carSelect.value = carOptions[category.value][0];

  //Immediately update rates for the first car
  updateRates();
}

function updateDurationLabel() {
  const period = document.getElementById("period").value;
  const label = document.getElementById("durationLabel");

  if (period === "daily") label.textContent = "Number of Days:";
  else if (period === "weekly") label.textContent = "Number of Weeks:";
  else if (period === "monthly") label.textContent = "Number of Months:";
}


// =======================
// BOOKING CALCULATION
// =======================

const rates = {
  "Hyundai Ioniq 6": { day: 120, week: 750, month: 2800 },
  "BYD Atto 3":     { day: 100, week: 650, month: 2400 },
  "Nissan Leaf":    { day: 90,  week: 580, month: 2200 },
  "Tesla Model 3":  { day: 150, week: 950, month: 3500 },
  "BMW i4":         { day: 160, week: 1000, month: 3700 },
  "Mercedes EQE":   { day: 180, week: 1150, month: 4300 }
};

function liveCalculate() {
  const startInput = document.getElementById("startDate")?.value;
  const endInput   = document.getElementById("endDate")?.value;
  const car        = document.getElementById("car")?.value;

  if (!startInput || !endInput || !car) return;

  const start = new Date(startInput);
  const end   = new Date(endInput);

  if (end < start) {
    document.getElementById("summary").innerHTML =
      "<span style='color:red'>End date must be after start date.</span>";
    return;
  }

  const diffTime  = end - start;
  const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

  let remaining = totalDays;
  let months = Math.floor(remaining / 30);
  remaining %= 30;
  let weeks = Math.floor(remaining / 7);
  let days = remaining % 7;

  const r = rates[car];

  const cost =
    (months * r.month) +
    (weeks  * r.week) +
    (days   * r.day);

  document.getElementById("summary").innerHTML =
    `
    <strong>Booking Summary</strong><br>
    ${months} month(s), ${weeks} week(s), ${days} day(s)<br>
    Total Days: ${totalDays}<br>
    Total Cost: <span class="price">$${cost}</span>
    `;
}

function updateRates() {
  const car = document.getElementById("car").value;
  const r = rates[car];

  document.getElementById("rateBox").innerHTML = `
    <strong>Rental Rates</strong><br>
    Daily: $${r.day} / day<br>
    Weekly: $${r.week} / week<br>
    Monthly: $${r.month} / month
  `;

  liveCalculate();
}


// =================================
// LIVE VALIDATION (credit card)
// =================================

const cardNumberInput = document.getElementById('cardNumber');
const cardExpiryInput = document.getElementById('cardExpiry');
const cardCVVInput = document.getElementById('cardCVV');

const cardNumberError = document.getElementById('cardNumberError');
const cardExpiryError = document.getElementById('cardExpiryError');
const cardCVVError = document.getElementById('cardCVVError');

// Card Number
cardNumberInput.addEventListener('input', function() {
  let digits = cardNumberInput.value.replace(/\D/g, '');
  cardNumberInput.value = digits.replace(/(.{4})/g, '$1 ').trim(); // add spacing every 4 digits

  if (digits.length < 16) {
    cardNumberInput.style.borderColor = 'red';
    cardNumberError.textContent = 'Card number must be 16 digits';
  } else {
    cardNumberInput.style.borderColor = '#22c55e';
    cardNumberError.textContent = '';
  }
});

// Expiry
cardExpiryInput.addEventListener('input', function() {
  let val = cardExpiryInput.value.replace(/\D/g, '');
  if (val.length > 2) val = val.slice(0,2) + '/' + val.slice(2,4);
  cardExpiryInput.value = val;

  const parts = val.split('/');
  const month = parseInt(parts[0]);
  if (parts.length !== 2 || month < 1 || month > 12 || parts[1].length !== 2) {
    cardExpiryInput.style.borderColor = 'red';
    cardExpiryError.textContent = 'Enter a valid expiry MM/YY';
  } else {
    cardExpiryInput.style.borderColor = '#22c55e';
    cardExpiryError.textContent = '';
  }
});

// CVV
cardCVVInput.addEventListener('input', function() {
  let digits = cardCVVInput.value.replace(/\D/g, '');
  cardCVVInput.value = digits;

  if (digits.length < 3 || digits.length > 4) {
    cardCVVInput.style.borderColor = 'red';
    cardCVVError.textContent = 'CVV must be 3 or 4 digits';
  } else {
    cardCVVInput.style.borderColor = '#22c55e';
    cardCVVError.textContent = '';
  }
});


// =================================
// Booking Confirmation
// =================================

// Format YYYY-MM-DD → DD/MM/YYYY
function formatDate(input) {
  if (!input) return '';
  const [year, month, day] = input.split('-');
  return `${day}/${month}/${year}`;
}

// Called when the user clicks "Confirm Booking"
function confirmBooking() {
  const carImages = {
    "Hyundai Ioniq 6": "images/hyundai-large.jpg",
    "BYD Atto 3": "images/byd-large.jpg",
    "Nissan Leaf": "images/nissan-large.jpg",
    "Tesla Model 3": "images/tesla-large.jpg",
    "BMW i4": "images/bmw-large.jpg",
    "Mercedes EQE": "images/mercedes-large.jpg"
  };

  const fields = [
    'name', 'email', 'carCategory', 'car', 'pickupBranch',
    'startDate', 'endDate', 'cardName', 'cardNumber', 'cardExpiry', 'cardCVV'
  ];

  let missing = [];

  // Reset previous highlights
  fields.forEach(id => document.getElementById(id).style.borderColor = '');

  // Check for empty fields
  fields.forEach(id => {
    if (!document.getElementById(id).value.trim()) {
      missing.push(id);
      document.getElementById(id).style.borderColor = 'red'; // highlight
    }
  });

  if (missing.length > 0) {
    alert("Please fill out all required fields before confirming your booking.");
    document.getElementById(missing[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const name     = document.getElementById('name').value.trim();
  const email    = document.getElementById('email').value.trim();
  const category = document.getElementById('carCategory').value;
  const car      = document.getElementById('car').value;
  const branch   = document.getElementById('pickupBranch').value;
  const start    = document.getElementById('startDate').value;
  const end      = document.getElementById('endDate').value;
  const cardName = document.getElementById('cardName').value.trim();
  const cardNum  = document.getElementById('cardNumber').value.trim();
  const cardExp  = document.getElementById('cardExpiry').value.trim();
  const cardCVV  = document.getElementById('cardCVV').value.trim();
  const costText = document.querySelector('#summary .price')?.textContent || "$0";

  // Final check for empty fields
  if (!name || !email || !category || !car || !branch || !start || !end || !cardName || !cardNum || !cardExp || !cardCVV) {
    alert("Please fill out all fields before confirming your booking.");
    return;
  }

  // ================= Store current booking for booking confirmation =================
  sessionStorage.setItem('bookingCarImage', carImages[car] || '');
  sessionStorage.setItem('bookingName', name);
  sessionStorage.setItem('bookingEmail', email);
  sessionStorage.setItem('bookingCategory', category);
  sessionStorage.setItem('bookingCar', car);
  sessionStorage.setItem('bookingPeriod', `${formatDate(start)} to ${formatDate(end)}`);
  sessionStorage.setItem('bookingBranch', branch);
  sessionStorage.setItem('bookingCost', costText);
  sessionStorage.setItem('bookingCard', cardNum);

  // ================= Store all bookings in session =================
  const allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');

  allBookings.push({
    name: name,
    email: email,
    category: category,
    car: car,
    branch: branch,
    period: `${formatDate(start)} to ${formatDate(end)}`,
    cost: costText,
    card: cardNum,
    carImage: carImages[car] || '',
    status: "Booked" // use this to track returned cars later
  });

  sessionStorage.setItem('allBookings', JSON.stringify(allBookings));

  // Redirect to booking confirmation
  window.location.href = "booking-confirmation.html";
}

function loadBookingConfirmation() {
  const confirmCarImage = document.getElementById('confirmCarImage');
  if (!confirmCarImage) return; // only run on confirmation page

  confirmCarImage.src = sessionStorage.getItem('bookingCarImage') || '';
  document.getElementById('confirmName').textContent = sessionStorage.getItem('bookingName') || '';
  document.getElementById('confirmEmail').textContent = sessionStorage.getItem('bookingEmail') || '';
  document.getElementById('confirmCar').textContent = sessionStorage.getItem('bookingCar') || '';
  document.getElementById('confirmBranch').textContent = sessionStorage.getItem('bookingBranch') || '';
  document.getElementById('confirmPeriod').textContent = sessionStorage.getItem('bookingPeriod') || '';
  document.getElementById('confirmCost').textContent = sessionStorage.getItem('bookingCost') || '';

  const card = sessionStorage.getItem('bookingCard') || '';
  document.getElementById('confirmCardLast4').textContent = card.slice(-4);
}

function loadBookingsDropdown() {
  const dropdown = document.getElementById('bookingsListDropdown');
  if (!dropdown) return; // only run if dropdown exists

  const allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');
  dropdown.innerHTML = '';

  allBookings.forEach((b, i) => {
    const div = document.createElement('div');
    div.className = 'booking-item';
    div.textContent = `${b.car} (${b.period}) - ${b.status}`;
    dropdown.appendChild(div);
  });

  if (allBookings.length > 0) {
    document.getElementById('bookingsDropdown').style.display = 'block';
  }
}

function loadBookingRecords() {
  const container = document.getElementById('bookingsList'); // your bookings page container
  if (!container) return;

  const allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');
  container.innerHTML = '';

  if (allBookings.length === 0) {
    container.innerHTML = '<p>No bookings found.</p>';
  } else {
    allBookings.forEach((b, i) => {
      container.innerHTML += `
        <div class="booking-card" id="booking-${i}">
          <p><strong>Booking ${i+1}</strong> - Status: ${b.status || 'Booked'}</p>
          <img src="${b.carImage}" alt="${b.car}" class="booking-car-image">
          <p>Name: ${b.name}</p>
          <p>Car: ${b.car}</p>
          <p>Pickup: ${b.branch}</p>
          <p>Period: ${b.period}</p>
          <p>Total: ${b.cost}</p>
          ${b.status !== 'Returned' ? `<button onclick="showInspectionPanel(${i})" class="return-btn">Return Car</button>` : `<span class="returned-label">Returned</span>`}
          <div id="inspection-${i}" class="inspection-panel"></div>
        </div>
      `;
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadBookingConfirmation();  // only fills confirmation page if present
  loadBookingsDropdown();     // only fills dropdown if present
  loadBookingRecords();       // only fills bookings/return page if present
});

// =================================
// Return
// =================================

document.addEventListener('DOMContentLoaded', () => {
  const bookingsList = document.getElementById('bookingsList');
  bookingsList.innerHTML = '';

  const allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');

  if (allBookings.length === 0) {
    bookingsList.innerHTML = '<p>No bookings found.</p>';
  } else {
    allBookings.forEach((b, i) => {
      bookingsList.innerHTML += `
        <div class="booking-card" id="booking-${i}">
          <p><strong>Booking ${i+1}</strong> - Status: ${b.status || 'Booked'}</p>
          <img src="${b.carImage}" alt="${b.car}" class="booking-car-image">
          <p>Name: ${b.name}</p>
          <p>Car: ${b.car}</p>
          <p>Pickup: ${b.branch}</p>
          <p>Period: ${b.period}</p>
          <p>Total: ${b.cost}</p>
          ${b.status !== 'Returned' ? `<button onclick="showInspectionPanel(${i})" class="return-btn">Return Car</button>` : `<span class="returned-label">Returned</span>`}
          <div id="inspection-${i}" class="inspection-panel"></div>
        </div>
      `;
    });
  }
});

function showInspectionPanel(index) {
  const allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');
  const panel = document.getElementById(`inspection-${index}`);
  if (!panel) return;

  const baseCost = parseFloat(allBookings[index].cost.replace('$','')) || 0;

  panel.innerHTML = `
    <p>Inspecting <strong>${allBookings[index].car}</strong></p>
    <label>Damage cost: $</label>
    <input type="number" id="damage-${index}" min="0" value="0">
    <span id="total-${index}"> | Final Total: $${baseCost.toFixed(2)}</span><br><br>
    <button onclick="confirmReturn(${index})" class="confirm-btn">Confirm Payment & Return</button>
    <button onclick="hideInspectionPanel(${index})" class="cancel-btn">Cancel</button>
  `;
  panel.style.display = 'block';

  const damageInput = document.getElementById(`damage-${index}`);
  damageInput.addEventListener('input', () => {
    const damage = parseFloat(damageInput.value) || 0;
    document.getElementById(`total-${index}`).textContent = ` | Final Total: $${(baseCost + damage).toFixed(2)}`;
  });
}

function hideInspectionPanel(index) {
  const panel = document.getElementById(`inspection-${index}`);
  if (panel) panel.style.display = 'none';
}

function confirmReturn(index) {
  let allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');
  if (!allBookings[index]) return;

  const damage = parseFloat(document.getElementById(`damage-${index}`).value) || 0;
  const baseCost = parseFloat(allBookings[index].cost.replace('$','')) || 0;
  const finalTotal = baseCost + damage;

  if (!confirm(`Total payment $${finalTotal.toFixed(2)}. Confirm return?`)) return;

  allBookings[index].status = 'Returned';
  allBookings[index].damageCost = damage.toFixed(2);
  allBookings[index].finalTotal = finalTotal.toFixed(2);

  sessionStorage.setItem('allBookings', JSON.stringify(allBookings));
  location.reload();
}


// =======================
// HEADER: LOGIN & BOOKINGS DROPDOWN
// =======================
document.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn = sessionStorage.getItem("loggedIn") === "true";

  // Header links
  const loginLink = document.getElementById("loginLink");
  const logoutLink = document.getElementById("logoutLink");

  if (loginLink) loginLink.style.display = isLoggedIn ? "none" : "inline";
  if (logoutLink) logoutLink.style.display = isLoggedIn ? "inline" : "none";

  // Bookings dropdown
  const bookingsDropdown = document.getElementById('bookingsDropdown');
  const bookingsBtn = document.getElementById('bookingsBtn');
  const bookingsListDropdown = document.getElementById('bookingsListDropdown');

  if (bookingsDropdown && bookingsBtn && bookingsListDropdown) {
    const allBookings = JSON.parse(sessionStorage.getItem('allBookings') || '[]');

    if (allBookings.length > 0) {
      bookingsDropdown.style.display = 'inline-block';

      // Populate dropdown with all bookings
      bookingsListDropdown.innerHTML = allBookings.map((b, i) => {
        return `
          <div class="booking-item" id="booking-${i}" style="cursor:pointer">
            <strong>${b.car}</strong><br>
            Pickup: ${b.branch}<br>
            Period: ${b.period}<br>
            Total: ${b.cost}<br>
            Status: ${b.status || 'Booked'}
          </div>
        `;
      }).join('');

      // Click to go to bookings record page
      allBookings.forEach((b, i) => {
        const item = document.getElementById(`booking-${i}`);
        if (item) {
          item.addEventListener('click', () => {
            window.location.href = "bookings-record.html";
          });
        }
      });

      // Toggle dropdown
      bookingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        bookingsListDropdown.classList.toggle('show');
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!bookingsDropdown.contains(e.target)) {
          bookingsListDropdown.classList.remove('show');
        }
      });

    } else {
      bookingsDropdown.style.display = 'none'; // hide if no bookings
    }
  }
});