async function loadServices() {
    const res = await fetch('http://localhost:8080/api/services');
    const services = await res.json();
    const container = document.getElementById('services');
    container.innerHTML = '';
    services.forEach(s => {
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.innerHTML = `
          <div class="card service-card">
            <div class="card-body">
              <h5 class="card-title">${s.name}</h5>
              <p class="card-text"><strong>Provider:</strong> ${s.providerName} (${s.experience})</p>
              <p class="card-text"><strong>City:</strong> ${s.city} <strong>Price:</strong> ₹${s.price}</p>
              <button class="btn btn-primary" onclick="bookService(${s.id})">Book</button>
            </div>
          </div>
        `;
        container.appendChild(col);
    });
}

function getToken() {
    return localStorage.getItem('token');
}

function requireLogin() {
    alert('Please login/register to book a service.');
    window.location.href = '/login.html';
}

async function bookService(serviceId) {
    const token = getToken();
    if (!token) return requireLogin();
    const place = prompt('Enter place/address for service:');
    const datetime = prompt('Enter datetime (YYYY-MM-DDTHH:MM, e.g. 2025-09-25T10:30):');
    if (!place || !datetime) return;
    const res = await fetch('http://localhost:8080/api/bookings', {
        method: 'POST',
        headers: {'Content-Type':'application/json', 'Authorization':'Bearer ' + token},
        body: JSON.stringify({serviceId: String(serviceId), place, datetime})
    });
    const data = await res.json();
    if (res.ok) {
        alert('Service booked successfully!');
    } else {
        alert('Booking failed: ' + (data.error || JSON.stringify(data)));
    }
}

window.addEventListener('load', () => {
    loadServices();
});
