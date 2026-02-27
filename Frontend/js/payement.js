async function confirmPayment() {
    const params = new URLSearchParams(window.location.search);
    const reservationId = params.get("reservationId");
    const paypalOrderId = params.get("token");

    const title = document.getElementById("title");
    const message = document.getElementById("message");
    const status = document.getElementById("status");
    const loader = document.getElementById("loader");
    const progressBar = document.getElementById("progress-bar");
    const icon = document.getElementById("icon");
    const btn = document.getElementById("btn");

    if (!reservationId || !paypalOrderId) {
    loader.style.display = "none";
    progressBar.style.display = "none";
    icon.textContent = "❌";
    title.textContent = "Missing Data";
    message.textContent = "Reservation ID or PayPal token is missing.";
    status.textContent = "Unable to confirm reservation.";
    status.classList.add("error");
    btn.style.display = "inline-block";
    return;
    }

    const jwt = localStorage.getItem("token");

    if (!jwt) {
    loader.style.display = "none";
    progressBar.style.display = "none";
    icon.textContent = "🔒";
    title.textContent = "Login Required";
    message.textContent = "You must be logged in to confirm the reservation.";
    status.textContent = "Authentication token missing.";
    status.classList.add("error");
    return;
    }

    try {
    status.textContent = "Confirming reservation...";

    const pendingUpdateStr = localStorage.getItem('pendingReservationUpdate');
    const pendingUpdate = pendingUpdateStr ? JSON.parse(pendingUpdateStr) : null;
    const requestBody = {
        paypalOrderId
    };

    if (pendingUpdate) {
        if (parseInt(pendingUpdate.reservationId) === parseInt(reservationId)) {
        requestBody.numberOfSeats = pendingUpdate.numberOfSeats;
        requestBody.luggageType = pendingUpdate.luggageType;
        requestBody.mealType = pendingUpdate.mealType;
        requestBody.totalPrice = pendingUpdate.totalPrice;
        } else {
        console.log('IDs do NOT match - no update data added');
        }
    } else {
        console.log('No pending update data in localStorage');
    }

    const res = await fetch(`http://localhost:5000/api/reservations/${reservationId}/confirm`, {
        method: "POST",
        headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${jwt}`
        },
        body: JSON.stringify(requestBody)
    });

    const data = await res.json();

    if (data.success) {
        localStorage.removeItem('pendingReservationUpdate');
    }

    if (!data.success) {
        loader.style.display = "none";
        progressBar.style.display = "none";
        icon.textContent = "❌";
        title.textContent = "Payment Failed";
        message.textContent = data.message || "Payment confirmation failed.";
        status.textContent = "Reservation still pending.";
        status.classList.add("error");
        btn.style.display = "inline-block";
        return;
    }

    loader.style.display = "none";
    progressBar.style.display = "none";
    icon.textContent = "✅";
    title.textContent = "Payment Successful!";
    message.textContent = "Your reservation has been confirmed. Thank you for booking with us!";
    status.textContent = "Redirecting to My Reservations...";
    status.classList.add("success");

    btn.style.display = "inline-block";

    setTimeout(() => {
        window.location.href = "/my-reservations.html";
    }, 2000);

    } catch (err) {
        loader.style.display = "none";
        progressBar.style.display = "none";
        icon.textContent = "❌";
        title.textContent = "Error";
        message.textContent = err.message || "Something went wrong.";
        status.textContent = "Failed to confirm payment.";
        status.classList.add("error");
        btn.style.display = "inline-block";
    }
}

confirmPayment();