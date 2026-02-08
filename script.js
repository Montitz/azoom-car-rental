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
  const isLoggedIn = sessionStorage.getItem("loggedIn");
  const loginLink = document.getElementById("loginLink");
  const logoutLink = document.getElementById("logoutLink");

  if (loginLink && logoutLink) {
    loginLink.style.display = isLoggedIn ? "none" : "inline";
    logoutLink.style.display = isLoggedIn ? "inline" : "none";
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
// 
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
    // Scroll to first missing field (optional, improves UX)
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

  if (!name || !email || !category || !car || !branch || !start || !end || !cardName || !cardNum || !cardExp || !cardCVV) {
    alert("Please fill out all fields before confirming your booking.");
    return;
  }

  // Store form inputs
  sessionStorage.setItem('bookingCarImage', carImages[car] || '');
  sessionStorage.setItem('bookingName', name);
  sessionStorage.setItem('bookingEmail', email);
  sessionStorage.setItem('bookingCategory', category);
  sessionStorage.setItem('bookingCar', car);
  sessionStorage.setItem('bookingPeriod', `${formatDate(start)} to ${formatDate(end)}`);
  sessionStorage.setItem('bookingBranch', branch);
  sessionStorage.setItem('bookingCost', costText);
  sessionStorage.setItem('bookingCard', cardNum);

  // Redirect
  window.location.href = "booking-confirmation.html";
}



