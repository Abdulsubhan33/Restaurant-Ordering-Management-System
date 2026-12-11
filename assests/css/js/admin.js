let currentPassword = "admin123";

document.getElementById("login-btn").onclick = function() {
   let pass = document.getElementById("admin-pass").value;
    if (pass === currentPassword) {
        document.getElementById("login-screen").style.display = "none";
        document.getElementById("dashboard").style.display = "block";
       loadOrders();
    } else {
        document.getElementById("login-error").style.display = "block";
    }
};

document.getElementById("logout-btn").onclick = function() {
    location.reload();
};

function showSection(sectionName) {
    if (sectionName === 'kitchen') {
        document.getElementById("kitchen-section").style.display = "block";
        document.getElementById("history-section").style.display = "none";
    } else {
        document.getElementById("kitchen-section").style.display = "none";
        document.getElementById("history-section").style.display = "block";
    }
}