// ===========================
// Firebase Configuration
// ===========================

const firebaseConfig = {
    apiKey: "AIzaSyCXtM_F9EsoQ-EL_zg-CSug9qYRqnStRBg",
    authDomain: "flight-booking-f7c9c.firebaseapp.com",
    projectId: "flight-booking-f7c9c",
    storageBucket: "flight-booking-f7c9c.firebasestorage.app",
    messagingSenderId: "1040671990010",
    appId: "1:1040671990010:web:5b02a7ce8900f7071ea943",
    measurementId: "G-X3CV1T347P"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const analytics = firebase.analytics();

console.log('🔥 Firebase Connected Successfully');

// ===========================
// Flight Data & State Management
// ===========================

let searchData = {};
let availableFlights = [];
let selectedFlight = null;
let selectedClass = null;

// Mock airlines database
const airlines = [
    { code: 'SV', name: 'SkyVoyage Airlines', color: '#667eea' },
    { code: 'AA', name: 'AeroAtlas', color: '#f093fb' },
    { code: 'CE', name: 'CloudExpress', color: '#4facfe' },
    { code: 'WW', name: 'WindWings', color: '#43e97b' },
    { code: 'SS', name: 'StarrySky Airways', color: '#f5576c' }
];

// ===========================
// Utility Functions
// ===========================

function generateFlightNumber() {
    const airline = airlines[Math.floor(Math.random() * airlines.length)];
    const number = Math.floor(Math.random() * 9000) + 1000;
    return { airline, flightNumber: `${airline.code}${number}` };
}

function generateRandomTime(baseHour = 0) {
    const hour = (baseHour + Math.floor(Math.random() * 6)) % 24;
    const minute = Math.floor(Math.random() * 60);
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

function calculateDuration(departTime, arriveTime) {
    const [dH, dM] = departTime.split(':').map(Number);
    const [aH, aM] = arriveTime.split(':').map(Number);

    let hours = aH - dH;
    let minutes = aM - dM;

    if (minutes < 0) {
        hours -= 1;
        minutes += 60;
    }

    if (hours < 0) {
        hours += 24;
    }

    return `${hours}h ${minutes}m`;
}

function formatCurrency(amount) {
    return `$${amount.toLocaleString()}`;
}

function generateFlights(from, to, count = 6) {
    const flights = [];
    const basePrice = Math.floor(Math.random() * 200) + 300;

    for (let i = 0; i < count; i++) {
        const { airline, flightNumber } = generateFlightNumber();
        const departTime = generateRandomTime(6 + i * 2);
        const baseArrival = parseInt(departTime.split(':')[0]) + 2 + Math.floor(Math.random() * 4);
        const arriveTime = generateRandomTime(baseArrival);
        const duration = calculateDuration(departTime, arriveTime);

        const priceVariation = Math.floor(Math.random() * 150);
        const economyPrice = basePrice + priceVariation;
        const businessPrice = economyPrice * 2.5;
        const firstClassPrice = economyPrice * 4;

        flights.push({
            id: `flight-${Date.now()}-${i}`,
            flightNumber,
            airline,
            from,
            to,
            departTime,
            arriveTime,
            duration,
            classes: {
                economy: {
                    name: 'Economy',
                    price: economyPrice,
                    seats: Math.floor(Math.random() * 50) + 10
                },
                business: {
                    name: 'Business',
                    price: businessPrice,
                    seats: Math.floor(Math.random() * 20) + 5
                },
                first: {
                    name: 'First Class',
                    price: firstClassPrice,
                    seats: Math.floor(Math.random() * 10) + 2
                }
            }
        });
    }

    return flights;
}

// ===========================
// Section Navigation
// ===========================

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// ===========================
// Search Form Handler
// ===========================

document.getElementById('searchForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const fromCity = document.getElementById('fromCity').value.trim();
    const toCity = document.getElementById('toCity').value.trim();
    const departDate = document.getElementById('departDate').value;
    const passengers = document.getElementById('passengers').value;

    // Store search data
    searchData = { fromCity, toCity, departDate, passengers };

    // Generate flights
    availableFlights = generateFlights(fromCity, toCity);

    // Display flights
    displayFlights();

    // Show results section
    showSection('resultsSection');
});

// Swap cities button
document.getElementById('swapButton').addEventListener('click', function () {
    const fromCity = document.getElementById('fromCity');
    const toCity = document.getElementById('toCity');

    const temp = fromCity.value;
    fromCity.value = toCity.value;
    toCity.value = temp;
});

// Set minimum date to today
document.getElementById('departDate').min = new Date().toISOString().split('T')[0];

// ===========================
// Flight Display
// ===========================

function displayFlights() {
    const flightsList = document.getElementById('flightsList');
    const routeInfo = document.getElementById('routeInfo');

    routeInfo.textContent = `${searchData.fromCity} → ${searchData.toCity} • ${new Date(searchData.departDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;

    flightsList.innerHTML = '';

    availableFlights.forEach((flight, index) => {
        const flightCard = createFlightCard(flight, index);
        flightsList.appendChild(flightCard);

        // Stagger animation
        setTimeout(() => {
            flightCard.style.opacity = '1';
            flightCard.style.transform = 'translateX(0)';
        }, index * 100);
    });
}

function createFlightCard(flight, index) {
    const card = document.createElement('div');
    card.className = 'flight-card';
    card.style.opacity = '0';
    card.style.transform = 'translateX(-30px)';
    card.style.transition = 'all 0.5s ease';

    card.innerHTML = `
        <div class="flight-header">
            <div class="airline-info">
                <div class="airline-logo" style="background: ${flight.airline.color}">
                    ${flight.airline.code}
                </div>
                <div class="airline-details">
                    <h3>${flight.airline.name}</h3>
                    <p>${flight.flightNumber}</p>
                </div>
            </div>
            <div class="flight-badge">${Math.random() > 0.5 ? 'Popular' : 'Best Value'}</div>
        </div>
        
        <div class="flight-route">
            <div class="route-point">
                <div class="time">${flight.departTime}</div>
                <div class="city">${flight.from}</div>
            </div>
            
            <div class="route-line">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                </svg>
                <div class="duration">${flight.duration}</div>
                <div class="line"></div>
            </div>
            
            <div class="route-point">
                <div class="time">${flight.arriveTime}</div>
                <div class="city">${flight.to}</div>
            </div>
        </div>
        
        <div class="class-options" id="classOptions-${flight.id}">
            ${Object.keys(flight.classes).map(classKey => {
        const classInfo = flight.classes[classKey];
        return `
                    <div class="class-option" data-flight-id="${flight.id}" data-class="${classKey}">
                        <div class="class-name">${classInfo.name}</div>
                        <div class="class-price">${formatCurrency(classInfo.price)}</div>
                        <div class="seats">${classInfo.seats} seats left</div>
                    </div>
                `;
    }).join('')}
        </div>
        
        <button class="select-flight-btn" id="selectBtn-${flight.id}" disabled>
            Select Flight
        </button>
    `;

    // Add class selection handlers
    const classOptions = card.querySelectorAll('.class-option');
    const selectBtn = card.querySelector('.select-flight-btn');

    classOptions.forEach(option => {
        option.addEventListener('click', function () {
            // Remove selection from all classes in this card
            classOptions.forEach(opt => opt.classList.remove('selected'));

            // Add selection to clicked class
            this.classList.add('selected');

            // Enable select button
            selectBtn.disabled = false;

            // Store selection
            const flightId = this.dataset.flightId;
            const classType = this.dataset.class;

            selectBtn.onclick = () => selectFlightAndClass(flightId, classType);
        });
    });

    return card;
}

function selectFlightAndClass(flightId, classType) {
    selectedFlight = availableFlights.find(f => f.id === flightId);
    selectedClass = classType;

    // Prepare booking form
    prepareBookingForm();

    // Show booking section
    showSection('bookingSection');
}

// ===========================
// Booking Form
// ===========================

function prepareBookingForm() {
    const selectedFlightInfo = document.getElementById('selectedFlightInfo');
    const classInfo = selectedFlight.classes[selectedClass];

    selectedFlightInfo.textContent = `${selectedFlight.airline.name} - ${selectedFlight.flightNumber} • ${classInfo.name}`;

    // Update summary
    document.getElementById('summaryFlight').textContent = selectedFlight.flightNumber;
    document.getElementById('summaryRoute').textContent = `${selectedFlight.from} → ${selectedFlight.to}`;
    document.getElementById('summaryClass').textContent = classInfo.name;
    document.getElementById('summaryPassengers').textContent = `${searchData.passengers} Passenger(s)`;

    const totalPrice = classInfo.price * parseInt(searchData.passengers);
    document.getElementById('summaryTotal').textContent = formatCurrency(totalPrice);
}

document.getElementById('bookingForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Processing...</span>';

    // Get form data
    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        mobile: document.getElementById('mobile').value,
        dateOfBirth: document.getElementById('dateOfBirth').value,
        passportNumber: document.getElementById('passportNumber').value
    };

    const classInfo = selectedFlight.classes[selectedClass];
    const totalPrice = classInfo.price * parseInt(searchData.passengers);

    // Prepare booking data for Firebase
    const bookingData = {
        passenger: formData,
        flight: {
            flightNumber: selectedFlight.flightNumber,
            airline: selectedFlight.airline.name,
            airlineCode: selectedFlight.airline.code,
            departureTime: selectedFlight.departTime,
            arrivalTime: selectedFlight.arriveTime,
            duration: selectedFlight.duration
        },
        route: {
            from: selectedFlight.from,
            to: selectedFlight.to,
            departureDate: searchData.departDate
        },
        class: classInfo.name,
        classType: selectedClass,
        passengers: parseInt(searchData.passengers),
        pricePerPassenger: classInfo.price,
        totalPrice: totalPrice,
        bookingId: 'BK' + Date.now(),
        bookedAt: firebase.firestore.FieldValue.serverTimestamp(),
        status: 'confirmed'
    };

    try {
        // Save to Firebase Firestore
        const docRef = await db.collection('bookings').add(bookingData);
        console.log('✅ Booking saved to Firebase with ID:', docRef.id);

        // Log analytics event
        analytics.logEvent('booking_completed', {
            flight: selectedFlight.flightNumber,
            class: selectedClass,
            total: totalPrice
        });

        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        showSuccessModal();

    } catch (error) {
        console.error('❌ Error saving booking:', error);
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        alert('Error processing booking. Please try again.');
    }
});

// Set maximum date of birth to 18 years ago
const maxDOB = new Date();
maxDOB.setFullYear(maxDOB.getFullYear() - 18);
document.getElementById('dateOfBirth').max = maxDOB.toISOString().split('T')[0];

// ===========================
// Navigation Buttons
// ===========================

document.getElementById('backToSearch').addEventListener('click', function () {
    showSection('searchSection');
});

document.getElementById('backToResults').addEventListener('click', function () {
    showSection('resultsSection');
});

// ===========================
// Success Modal
// ===========================

function showSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.classList.add('active');
}

document.getElementById('closeModal').addEventListener('click', function () {
    const modal = document.getElementById('successModal');
    modal.classList.remove('active');

    // Reset form and go back to search
    document.getElementById('searchForm').reset();
    document.getElementById('bookingForm').reset();
    selectedFlight = null;
    selectedClass = null;

    showSection('searchSection');
});

// Close modal on outside click
document.getElementById('successModal').addEventListener('click', function (e) {
    if (e.target === this) {
        document.getElementById('closeModal').click();
    }
});

// ===========================
// Initialize
// ===========================

// Set default date to tomorrow
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
document.getElementById('departDate').value = tomorrow.toISOString().split('T')[0];

console.log('✈️ SkyVoyage Flight Booking System Initialized');
