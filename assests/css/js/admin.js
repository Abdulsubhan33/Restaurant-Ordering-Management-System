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
function loadOrders() {
    let orders = getOrders();
    let activeDiv = document.getElementById("orders-list");
    let historyDiv = document.getElementById("history-list");
    
    activeDiv.innerHTML = "";
    historyDiv.innerHTML = "";

    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];
        let orderHtml = `
            <div class="admin-card">
                <h3>${order.orderId} - Table ${order.tableNumber}</h3>
                <p>Name: ${order.customerName}</p>
                <p>Status: <b>${order.status}</b></p>
                <p>Time: ${order.time}</p>
        `;

        for (let j = 0; j < order.items.length; j++) {
            orderHtml += `<p>- ${order.items[j].qty}x ${order.items[j].name}</p>`;
        }

        if (order.status === "Pending") {
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Cooking')">Start Cooking</button>`;
        } else if (order.status === "Cooking") {
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Ready')">Mark Ready</button>`;
        } else if (order.status === "Ready") {
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Completed')">Complete Order</button>`;
        }

        orderHtml += `</div>`;

        if (order.status === "Completed") {
            historyDiv.innerHTML += orderHtml;
        } else {
            activeDiv.innerHTML += orderHtml;
        }
    }
}
function updateStatus(orderId, newStatus) {
    let orders = getOrders();
    for (let i = 0; i < orders.length; i++) {
        if (orders[i].orderId === orderId) {
            orders[i].status = newStatus;
        }
    }
    saveOrders(orders);
    loadOrders(); 
}