let adminToken = null;
document.getElementById('adminLoginBtn').addEventListener('click', async () => {
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPass').value;
    const res = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({email, password})
    });
    const data = await res.json();
    if (res.ok && data.user && data.user.role === 'ADMIN') {
        adminToken = data.token;
        document.getElementById('authArea').style.display = 'none';
        document.getElementById('adminUI').style.display = 'block';
        loadAdminData();
    } else {
        alert('Invalid admin credentials');
    }
});

async function loadAdminData() {
    await loadServices();
    await loadBookings();
}

async function loadServices() {
    const res = await fetch('http://localhost:8080/api/services');
    const services = await res.json();
    const container = document.getElementById('servicesList');
    container.innerHTML = '';
    services.forEach(s => {
        const div = document.createElement('div');
        div.className = 'card mb-2';
        div.innerHTML = `<div class="card-body">
            <h6>${s.name} - ₹${s.price}</h6>
            <p>Provider: ${s.providerName} (${s.experience}) - ${s.city} - ${s.phone}</p>
            <button class="btn btn-sm btn-primary" onclick="editService(${s.id})">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteService(${s.id})">Delete</button>
        </div>`;
        container.appendChild(div);
    });
}

async function loadBookings() {
    const res = await fetch('http://localhost:8080/api/bookings', {
        headers: {'Authorization':'Bearer ' + adminToken}
    });
    const bookings = await res.json();
    const container = document.getElementById('bookingsList');
    container.innerHTML = '';
    bookings.forEach(b => {
        const div = document.createElement('div');
        div.className = 'card mb-2';
        div.innerHTML = `<div class="card-body">
            <strong>${b.service.name}</strong> booked by ${b.user.name} (${b.user.email}) on ${b.bookingDateTime} at ${b.place}
        </div>`;
        container.appendChild(div);
    });
}

document.getElementById('createService').addEventListener('click', async () => {
    const payload = {
        name: document.getElementById('s_name').value,
        providerName: document.getElementById('s_provider').value,
        experience: document.getElementById('s_exp').value,
        city: document.getElementById('s_city').value,
        phone: document.getElementById('s_phone').value,
        price: Number(document.getElementById('s_price').value)
    };
    const res = await fetch('http://localhost:8080/api/services', {
        method: 'POST',
        headers: {'Content-Type':'application/json', 'Authorization':'Bearer ' + adminToken},
        body: JSON.stringify(payload)
    });
    if (res.ok) {
        alert('Created');
        loadServices();
    } else {
        alert('Failed to create service');
    }
});

window.editService = async function(id) {
    const name = prompt('New name:');
    if (!name) return;
    const payload = { name };
    const res = await fetch('http://localhost:8080/api/services/' + id, {
        method: 'PUT',
        headers: {'Content-Type':'application/json', 'Authorization':'Bearer ' + adminToken},
        body: JSON.stringify(payload)
    });
    if (res.ok) loadServices(); else alert('Failed');
}

window.deleteService = async function(id) {
    if (!confirm('Delete service?')) return;
    const res = await fetch('http://localhost:8080/api/services/' + id, {
        method: 'DELETE',
        headers: {'Authorization':'Bearer ' + adminToken}
    });
    if (res.ok) loadServices(); else alert('Failed');
}
