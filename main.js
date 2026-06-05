/* ============================================
   main.js — Pakistan Tourism Website
   Connects to MongoDB Atlas via server.js
   ============================================ */

/* ============================================
   1. NAVBAR SCROLL EFFECT
   ============================================ */
window.addEventListener('scroll', function () {
  const nav = document.getElementById('mainNav');
  if (window.scrollY > 50) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

/* ============================================
   2. API HELPER — sends requests to server.js
   ============================================ */
async function apiRequest(endpoint, method = 'GET', data = null) {
  const options = {
    method: method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (data) options.body = JSON.stringify(data);
  try {
    const response = await fetch(API_BASE + endpoint, options);
    return await response.json();
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, message: 'Server not reachable' };
  }
}

/* ============================================
   3. DESTINATION FILTER BUTTONS
   ============================================ */
function filterDestinations(category, btn) {
  document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.dest-card-wrap').forEach(card => {
    if (category === 'all' || card.dataset.category === category)
      card.classList.remove('hidden');
    else
      card.classList.add('hidden');
  });
}

/* ============================================
   4. STAR RATING
   ============================================ */
const stars = document.querySelectorAll('.star');
stars.forEach(star => {
  star.addEventListener('click', function () {
    const val = parseInt(this.dataset.value);
    document.getElementById('ratingValue').value = val;
    stars.forEach(s =>
      parseInt(s.dataset.value) <= val
        ? s.classList.add('active')
        : s.classList.remove('active')
    );
  });
  star.addEventListener('mouseover', function () {
    const val = parseInt(this.dataset.value);
    stars.forEach(s =>
      parseInt(s.dataset.value) <= val
        ? s.classList.add('active')
        : s.classList.remove('active')
    );
  });
});

/* ============================================
   5. LOAD REVIEWS FROM MONGODB ATLAS
   ============================================ */
async function loadReviews() {
  const container = document.getElementById('reviewsContainer');
  container.innerHTML = '<div class="col-12 text-center" style="color:var(--muted)"><i class="bi bi-arrow-clockwise spin"></i> Loading reviews from MongoDB...</div>';

  const result = await apiRequest('/reviews');

  if (result.success && result.data.length > 0) {
    container.innerHTML = '';
    result.data.forEach(review => {
      const s = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      container.innerHTML += `
        <div class="col-md-4">
          <div class="review-card">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div>
                <p class="reviewer-name mb-0">${review.name}</p>
                <p class="review-dest">${review.destination || 'Pakistan'}</p>
              </div>
              <div class="review-stars">${s}</div>
            </div>
            <p class="review-text">"${review.review}"</p>
            <small style="color:var(--muted)">${new Date(review.date).toLocaleDateString()}</small>
          </div>
        </div>`;
    });
  } else {
    showDefaultReviews();
  }
}

/* Show sample reviews if MongoDB has none yet */
function showDefaultReviews() {
  const container = document.getElementById('reviewsContainer');
  const defaults = [
    { name: 'Ahmed Khan',  destination: 'Hunza Valley', rating: 5, text: 'Absolutely breathtaking! Hunza Valley is the most beautiful place I have ever visited.' },
    { name: 'Sarah Ali',   destination: 'Lahore City',  rating: 5, text: 'Lahore is a city of culture and food! The Badshahi Mosque left me speechless.' },
    { name: 'Usman Tariq', destination: 'Skardu',       rating: 5, text: 'Skardu is paradise on earth. The lakes, the mountains — highly recommended!' }
  ];
  container.innerHTML = '';
  defaults.forEach(r => {
    const s = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
    container.innerHTML += `
      <div class="col-md-4">
        <div class="review-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <p class="reviewer-name mb-0">${r.name}</p>
              <p class="review-dest">${r.destination}</p>
            </div>
            <div class="review-stars">${s}</div>
          </div>
          <p class="review-text">"${r.text}"</p>
          <small style="color:var(--muted)">Featured Review</small>
        </div>
      </div>`;
  });
}

/* ============================================
   6. SUBMIT REVIEW → saves to MongoDB Atlas
   ============================================ */
async function submitReview() {
  const name        = document.getElementById('reviewName').value.trim();
  const destination = document.getElementById('reviewDestination').value;
  const rating      = parseInt(document.getElementById('ratingValue').value);
  const review      = document.getElementById('reviewText').value.trim();

  if (!name || !review || rating === 0) {
    showMessage('reviewMsg', 'Please fill all fields and select a rating!', 'danger');
    return;
  }

  const result = await apiRequest('/reviews', 'POST', { name, destination, rating, review });

  if (result.success) {
    showMessage('reviewMsg', '✅ Review saved to MongoDB Atlas!', 'success');
    document.getElementById('reviewName').value = '';
    document.getElementById('reviewText').value = '';
    document.getElementById('ratingValue').value = '0';
    stars.forEach(s => s.classList.remove('active'));
    loadReviews();
  } else {
    showMessage('reviewMsg', '❌ ' + result.message, 'danger');
  }
}

/* ============================================
   7. SUBMIT BOOKING → saves to MongoDB Atlas
   ============================================ */
async function submitBooking() {
  const name        = document.getElementById('bookName').value.trim();
  const email       = document.getElementById('bookEmail').value.trim();
  const phone       = document.getElementById('bookPhone').value.trim();
  const destination = document.getElementById('bookDestination').value;
  const travelDate  = document.getElementById('bookDate').value;
  const persons     = document.getElementById('bookPersons').value;
  const message     = document.getElementById('bookMessage').value.trim();

  if (!name || !email || !phone || !destination || !travelDate || !persons) {
    showMessage('bookingMsg', 'Please fill all required fields!', 'danger');
    return;
  }

  const result = await apiRequest('/bookings', 'POST', {
    name, email, phone, destination, travelDate, persons, message
  });

  if (result.success) {
    showMessage('bookingMsg', '✅ Booking saved to MongoDB Atlas! We will contact you within 24 hours.', 'success');
    ['bookName','bookEmail','bookPhone','bookDate','bookMessage'].forEach(id =>
      document.getElementById(id).value = ''
    );
    document.getElementById('bookDestination').value = '';
    document.getElementById('bookPersons').value = '';
  } else {
    showMessage('bookingMsg', '❌ ' + result.message, 'danger');
  }
}

/* ============================================
   8. SUBMIT CONTACT → saves to MongoDB Atlas
   ============================================ */
async function submitContact() {
  const name    = document.getElementById('contactName').value.trim();
  const email   = document.getElementById('contactEmail').value.trim();
  const subject = document.getElementById('contactSubject').value.trim();
  const message = document.getElementById('contactMessage').value.trim();

  if (!name || !email || !message) {
    showMessage('contactMsg', 'Please fill your name, email, and message!', 'danger');
    return;
  }

  const result = await apiRequest('/contacts', 'POST', { name, email, subject, message });

  if (result.success) {
    showMessage('contactMsg', '✅ Message saved to MongoDB Atlas!', 'success');
    ['contactName','contactEmail','contactSubject','contactMessage'].forEach(id =>
      document.getElementById(id).value = ''
    );
  } else {
    showMessage('contactMsg', '❌ ' + result.message, 'danger');
  }
}

/* ============================================
   9. REGISTER → saves to MongoDB Atlas
   ============================================ */
async function registerUser() {
  const name     = document.getElementById('regName').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;

  if (!name || !email || !password) {
    showMessage('authMsg', 'Please fill all fields!', 'danger');
    return;
  }
  if (password.length < 6) {
    showMessage('authMsg', 'Password must be at least 6 characters!', 'warning');
    return;
  }

  const result = await apiRequest('/register', 'POST', { name, email, password });

  if (result.success) {
    showMessage('authMsg', '✅ Account created in MongoDB Atlas!', 'success');
    ['regName','regEmail','regPassword'].forEach(id =>
      document.getElementById(id).value = ''
    );
  } else {
    showMessage('authMsg', '❌ ' + result.message, 'danger');
  }
}

/* ============================================
   10. LOGIN → checks MongoDB Atlas
   ============================================ */
async function loginUser() {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    showMessage('authMsg', 'Please enter email and password!', 'danger');
    return;
  }

  const result = await apiRequest('/login', 'POST', { email, password });

  if (result.success) {
    showMessage('authMsg', `✅ Welcome back, ${result.name}!`, 'success');
    sessionStorage.setItem('loggedInUser', JSON.stringify({ name: result.name, email: result.email }));
    setTimeout(() => {
      document.querySelector('.btn-login').innerHTML = `<i class="bi bi-person-fill"></i> ${result.name}`;
      bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
    }, 1000);
  } else {
    showMessage('authMsg', '❌ ' + result.message, 'danger');
  }
}

/* ============================================
   11. SWITCH LOGIN / REGISTER TAB
   ============================================ */
function showTab(tab) {
  document.getElementById('loginTab').style.display    = tab === 'login'    ? 'block' : 'none';
  document.getElementById('registerTab').style.display = tab === 'register' ? 'block' : 'none';
  const tabs = document.querySelectorAll('#authTabs .nav-link');
  tabs[0].classList.toggle('active', tab === 'login');
  tabs[1].classList.toggle('active', tab === 'register');
  document.getElementById('authMsg').classList.add('d-none');
}

/* ============================================
   12. SHOW MESSAGE HELPER
   ============================================ */
function showMessage(id, msg, type) {
  const el = document.getElementById(id);
  el.className = `alert alert-${type}`;
  el.textContent = msg;
  el.classList.remove('d-none');
  setTimeout(() => el.classList.add('d-none'), 5000);
}

/* ============================================
   13. CHECK IF ALREADY LOGGED IN
   ============================================ */
function checkLoggedIn() {
  const user = sessionStorage.getItem('loggedInUser');
  if (user) {
    const u = JSON.parse(user);
    document.querySelector('.btn-login').innerHTML = `<i class="bi bi-person-fill"></i> ${u.name}`;
  }
}

/* ============================================
   PAGE LOAD
   ============================================ */
document.addEventListener('DOMContentLoaded', function () {
  loadReviews();
  checkLoggedIn();
});
