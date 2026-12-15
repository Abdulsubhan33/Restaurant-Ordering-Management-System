let currentPassword = "admin123";
let editingItemId= null;
function loadMenuItems(){
    let menulist = document.getElementById("admin-menu-list");
    if(!menulist) return;
    menulist.innerHTML= "";
    let menu = getMenu();
      for (let i = 0; i < menu.length; i++) {
        let item = menu[i];
        let div = document.createElement("div");
        div.className = "admin-menu-item";
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="admin-menu-info">
                <h4>${item.name}</h4>
                <p>Rs ${item.price}</p>
            </div>
            <div class="admin-menu-actions">
                <button onclick="editItem(${item.id})" class="btn-edit">Edit</button>
                <button onclick="removeItem(${item.id})" class="btn-delete">Delete</button>
            </div>
        `;
        menulist.appendChild(div);
    }
}
function removeItem(id) {
    if (confirm("Are you sure you want to delete this item?")) {
        deleteMenuItem(id);
        loadMenuItems();
    }
}
function attemptAdminLogin() {
    let pass = document.getElementById("admin-pass").value;
    if (pass === currentPassword) {
        document.getElementById("login-screen").style.display = "none";
        document.getElementById("dashboard").style.display = "block";
        showSection("kitchen");
    } else {
        document.getElementById("login-error").style.display = "block";
    }
}

document.getElementById("login-btn").onclick = attemptAdminLogin;

document.getElementById("admin-pass").addEventListener("keydown", function(e) {
    if (e.key === "Enter") attemptAdminLogin();
});

function toggleAdminPass() {
    let input = document.getElementById("admin-pass");
    let btn = document.getElementById("toggle-pass-btn");
    if (input.type === "password") {
        input.type = "text";
        btn.innerText = "Hide";
    } else {
        input.type = "password";
        btn.innerText = "Show";
    }
}

document.getElementById("logout-btn").onclick = function() {
    location.reload();
};

function showSection(sectionName) {
    document.getElementById("kitchen-section").style.display = "none";
    document.getElementById("history-section").style.display = "none";
    document.getElementById("menu-section").style.display = "none"; 
    document.getElementById("sales-section").style.display = "none";

    let navBtns = document.querySelectorAll("nav button");
    for (let i = 0; i < navBtns.length; i++) {
        let isActive = navBtns[i].getAttribute("onclick").includes("'" + sectionName + "'");
        navBtns[i].classList.toggle("active", isActive);
    }

    if (sectionName === 'kitchen') {
        document.getElementById("kitchen-section").style.display = "block";
        loadOrders();
    } else if (sectionName === 'history') {
        document.getElementById("history-section").style.display = "block";
        loadOrders();
    } else if (sectionName === 'menu') {
        document.getElementById("menu-section").style.display = "block";
        loadMenuItems();
    } else if (sectionName === 'sales') {
        document.getElementById("sales-section").style.display = "block";
        loadSales();
    }
}
let adminToastTimer;
function showAdminToast(msg) {
    let toast = document.getElementById("admin-toast");
    if (!toast) return;
    toast.innerText = msg;
    toast.classList.add("show");
    clearTimeout(adminToastTimer);
    adminToastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}


function loadOrders() {
    let orders = getOrders();
    let pendingDiv = document.getElementById("pending-list");
    let cookingDiv = document.getElementById("cooking-list");
    let readyDiv = document.getElementById("ready-list");
    let historyDiv = document.getElementById("history-list");
    
    pendingDiv.innerHTML = "";
    cookingDiv.innerHTML = "";
    readyDiv.innerHTML = "";
    historyDiv.innerHTML = "";

    let pendingCount = 0, cookingCount = 0, readyCount = 0;

    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];
        let orderTotal = 0;
        let timerBadge = "";

        if (order.status === "Cooking") {
            timerBadge = `<span class="card-timer-pill" data-type="cooking" data-start="${order.cookingStartedAt || Date.now()}">⏱ Calculating...</span>`;
        } else if (order.status === "Ready") {
            timerBadge = `<span class="card-timer-pill ready-timer" data-type="ready" data-start="${order.readyAt || Date.now()}">🍽 Serving soon...</span>`;
        }

        let orderHtml = `
            <div class="admin-card">
                <div class="admin-card-top">
                    <h3>${order.orderId} - Table ${order.tableNumber}</h3>
                    ${timerBadge}
                </div>
                <p>Name: <strong>${order.customerName}</strong></p>
                <p>Time: ${order.time}</p>
                <div class="invoice-box">
        `;

        for (let j = 0; j < order.items.length; j++) {
            let itemSubtotal = order.items[j].price * order.items[j].qty;
            orderTotal += itemSubtotal;
            orderHtml += `<p class="invoice-line">- ${order.items[j].qty}x ${order.items[j].name}<span>Rs ${itemSubtotal}</span></p>`;
        }
        orderHtml += `<p class="invoice-total"><span>Total Bill:</span><span>Rs ${orderTotal}</span></p></div>
        <button class="btn-print" onclick="printInvoice('${order.orderId}')">Print Bill</button>`;

        if (order.status === "Pending") {
            pendingCount++;
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Cooking')">Start Cooking</button></div>`;
            pendingDiv.innerHTML += orderHtml;
        } else if (order.status === "Cooking") {
            cookingCount++;
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Ready')">Mark Ready</button></div>`;
            cookingDiv.innerHTML += orderHtml;
        } else if (order.status === "Ready") {
            readyCount++;
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Served')">Mark Served</button></div>`;
            readyDiv.innerHTML += orderHtml;
        } else if (order.status === "Served" || order.status === "Completed") {
            orderHtml += `</div>`;
            historyDiv.innerHTML += orderHtml;
        }
    }

    if (pendingCount === 0) pendingDiv.innerHTML = `<p class="empty-col-msg">No pending orders</p>`;
    if (cookingCount === 0) cookingDiv.innerHTML = `<p class="empty-col-msg">Nothing cooking right now</p>`;
    if (readyCount === 0) readyDiv.innerHTML = `<p class="empty-col-msg">No orders waiting to serve</p>`;
    if (historyDiv.innerHTML === "") historyDiv.innerHTML = `<p class="empty-col-msg">No completed orders yet.</p>`;

    document.getElementById("pending-count").innerText = pendingCount;
    document.getElementById("cooking-count").innerText = cookingCount;
    document.getElementById("ready-count").innerText = readyCount;

    let activeSlots = cookingCount + readyCount;
    let slotText = document.getElementById("kitchen-slot-text");
    let slotFill = document.getElementById("slot-meter-fill");
    if (slotText && slotFill) {
        slotText.innerText = `Active Kitchen Load: ${activeSlots} / 8 Slots ${activeSlots >= 8 ? "(FULL - Queuing New Orders)" : ""}`;
        slotFill.style.width = Math.min(100, (activeSlots / 8) * 100) + "%";
        slotFill.style.backgroundColor = activeSlots >= 8 ? "#ef4444" : activeSlots >= 6 ? "#f59e0b" : "#10b981";
    }

    refreshAdminCardTimers();
}

function refreshAdminCardTimers() {
    let now = Date.now();
    let badges = document.querySelectorAll(".card-timer-pill");
    for (let i = 0; i < badges.length; i++) {
        let el = badges[i];
        let start = Number(el.getAttribute("data-start"));
        let type = el.getAttribute("data-type");
        let totalMs = type === "cooking" ? COOKING_TO_READY_MS : READY_TO_SERVED_MS;
        let leftSec = Math.max(0, Math.ceil((totalMs - (now - start)) / 1000));
        let m = Math.floor(leftSec / 60);
        let s = leftSec % 60;
        el.innerText = type === "cooking" ? `⏱ ${m}m ${s}s left` : `🍽 Auto-serve in ${m}m ${s}s`;
    }
}

setInterval(refreshAdminCardTimers, 1000);

function updateStatus(orderId, newStatus) {
    let orders = getOrders();
    let now = Date.now();
    for (let i = 0; i < orders.length; i++) {
        if (String(orders[i].orderId) === String(orderId)) {
            orders[i].status = newStatus;
            if (newStatus === "Cooking") orders[i].cookingStartedAt = now;
            if (newStatus === "Ready") orders[i].readyAt = now;
            if (newStatus === "Served") orders[i].servedAt = now;
        }
    }
    saveOrders(orders);
    loadOrders(); 
}

let knownOrderCount = getOrders().length;
window.addEventListener("storage", function(e) {
    if (e.key === "bitebox_orders") {
        let updated = getOrders();
        if (updated.length > knownOrderCount) {
            let newest = updated[updated.length - 1];
            showAdminToast(`New Order (${newest.orderId}) for Table ${newest.tableNumber}!`);
            playNewOrderChime();
        }
        knownOrderCount = updated.length;
        loadOrders();
        if (document.getElementById("sales-section").style.display === "block") loadSales();
    }
});
function previewMenuImage(url) {
    let img = document.getElementById("image-preview");
    if (url.trim()) {
        img.src = url.trim();
        img.style.display = "block";
    } else {
        img.style.display = "none";
    }
}

function editItem(id) {
    let menu = getMenu();
    for (let i = 0; i < menu.length; i++) {
        if (menu[i].id == id) {
            document.getElementById("new-name").value = menu[i].name;
            document.getElementById("new-price").value = menu[i].price;
            document.getElementById("new-category").value = menu[i].category || "Burgers";
            document.getElementById("new-image").value = menu[i].image;
            previewMenuImage(menu[i].image);

            editingItemId = id;

            let submitBtn = document.getElementById("submit-btn");
            if (submitBtn) {
                submitBtn.innerText = "Update Item";
                submitBtn.style.backgroundColor = "#d97736";
            }
            document.getElementById("cancel-edit-btn").style.display = "block";
            window.scrollTo({ top: 0, behavior: "smooth" });
            break;
        }
    }
}

function cancelEditItem() {
    editingItemId = null;
    document.getElementById("add-item-form").reset();
    document.getElementById("image-preview").style.display = "none";
    document.getElementById("cancel-edit-btn").style.display = "none";
    let submitBtn = document.getElementById("submit-btn");
    if (submitBtn) {
        submitBtn.innerText = "Add New Item";
        submitBtn.style.backgroundColor = "#1a3025";
    }
}

document.getElementById("add-item-form").onsubmit = function(e) {
    e.preventDefault();
    let itemName = document.getElementById("new-name").value;
    let itemPrice = document.getElementById("new-price").value;
    let itemCategory = document.getElementById("new-category").value;
    let itemImage = document.getElementById("new-image").value;

    if (editingItemId == null) {
        addMenuItem(itemName, itemPrice, itemImage, itemCategory);
    } else {
        updateMenuItem(editingItemId, itemName, itemPrice, itemImage, itemCategory);
        cancelEditItem();
    }

    document.getElementById("add-item-form").reset();
    document.getElementById("image-preview").style.display = "none";
    loadMenuItems();
    showAdminToast("Menu updated successfully!");
};

function filterAdminHistory() {
    let query = document.getElementById("history-search").value.toLowerCase().trim();
    let cards = document.querySelectorAll("#history-list .admin-card");
    for (let i = 0; i < cards.length; i++) {
        let text = cards[i].innerText.toLowerCase();
        cards[i].style.display = text.includes(query) ? "block" : "none";
    }
}

function printInvoice(orderId) {
    let orders = getOrders();
    let targetOrder = null;

    for (let i = 0; i < orders.length; i++) {
        if (String(orders[i].orderId) === String(orderId))  {
            targetOrder = orders[i];
            break;
        }
    }
    if (!targetOrder) return;
    let total = 0;
    let itemsRows = "";
    for (let j = 0; j < targetOrder.items.length; j++) {
        let item = targetOrder.items[j];
        let lineTotal = item.price * item.qty;
        total += lineTotal;
        itemsRows += `
            <tr>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>Rs ${item.price}</td>
                <td>Rs ${lineTotal}</td>
            </tr>
        `;
    }
    let printArea = document.getElementById("print-invoice-area");
    printArea.innerHTML = `
        <div class="receipt">
            <h2>BiteBox Restaurant</h2>
            <p>Official Customer Invoice</p>
            <hr>
            <p><strong>Order ID:</strong> ${targetOrder.orderId}</p>
            <p><strong>Customer:</strong> ${targetOrder.customerName}</p>
            <p><strong>Table:</strong> ${targetOrder.tableNumber}</p>
            <p><strong>Time:</strong> ${targetOrder.time}</p>
            <hr>
            <table>
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Rate</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>${itemsRows}</tbody>
            </table>
            <hr>
            <h3>Grand Total: Rs ${total}</h3>
            <p style="margin-top: 15px;">Thank you for dining with BiteBox!</p>
        </div>
    `;
    window.print();
}
function loadSales() {
    let orders = getOrders();
    let totalRevenue = 0;
    let servedCount = 0;
    let totalItems = 0;
    let tbody = document.getElementById("sales-table-body");
    tbody.innerHTML = "";
 
    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];
        if (order.status === "Served" || order.status === "Completed") {
            servedCount++;
            let orderBill = 0;
            let itemSummary = [];

            for (let j = 0; j < order.items.length; j++) {
                orderBill += order.items[j].price * order.items[j].qty;
                totalItems += order.items[j].qty;
                itemSummary.push(order.items[j].qty + "x " + order.items[j].name);
            }

            totalRevenue += orderBill;
            tbody.innerHTML += `
                <tr>
                    <td>${order.orderId}</td>
                    <td>${order.customerName}</td>
                    <td>${order.tableNumber}</td>
                    <td>${itemSummary.join(", ")}</td>
                    <td>${order.time}</td>
                    <td><strong>Rs ${orderBill}</strong></td>
                </tr>
            `;
        }
    }

    if (servedCount === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#666;">No served orders yet.</td></tr>`;
    }
    document.getElementById("total-revenue").innerText = totalRevenue;
    document.getElementById("total-served-orders").innerText = servedCount;
    document.getElementById("total-items-sold").innerText = totalItems;
}