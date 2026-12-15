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
    document.getElementById("kitchen-section").style.display = "none";
    document.getElementById("history-section").style.display = "none";
    document.getElementById("menu-section").style.display = "none"; 
    document.getElementById("sales-section").style.display = "none";
    if (sectionName === 'kitchen') {
        document.getElementById("kitchen-section").style.display = "block";
    } else if (sectionName === 'history') {
        document.getElementById("history-section").style.display = "block";
    } else if (sectionName === 'menu') {
        document.getElementById("menu-section").style.display = "block";
        loadMenuItems();
    } else if (sectionName === 'sales') {
        document.getElementById("sales-section").style.display = "block";
        loadSales();
    }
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

    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];
        let orderTotal = 0;
        let orderHtml = `
            <div class="admin-card">
                <h3>${order.orderId} - Table ${order.tableNumber}</h3>
                <p>Name: ${order.customerName}</p>
                <p>Status: <b>${order.status}</b></p>
                <p>Time: ${order.time}</p>
                <div class ="invoice-box">
        `;

        for (let j = 0; j < order.items.length; j++) {
            let itemSubtotal = order.items[j].price*order.items[j].qty;
            orderTotal += itemSubtotal;
            orderHtml += `<p class="invoice-line">- ${order.items[j].qty}x ${order.items[j].name}<span>Rs ${itemSubtotal}</span></p>`;
        }
        orderHtml += `<p class="invoice-total"><span>Total Bill:</span><span>Rs ${orderTotal}</span></p></div>
        <button class="btn-print" onclick="printInvoice('${order.orderId}')">Print Bill</button>`;

        if (order.status === "Pending") {
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Cooking')">Start Cooking</button>`;
            orderHtml += `</div>`;
            pendingDiv.innerHTML += orderHtml;
        } else if (order.status === "Cooking") {
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Ready')">Mark Ready</button>`;
            orderHtml += `</div>`;
            cookingDiv.innerHTML += orderHtml;
        } else if (order.status === "Ready") {
            orderHtml += `<button onclick="updateStatus('${order.orderId}', 'Served')">Mark Served</button>`;
            orderHtml += `</div>`;
            readyDiv.innerHTML += orderHtml;
        } else if (order.status === "Served" || order.status === "Completed") {
            orderHtml += `</div>`;
            historyDiv.innerHTML += orderHtml;
        }
    }
}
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
window.addEventListener("storage", function(e) {
    if (e.key === "bitebox_orders") {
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
document.getElementById("add-item-form").onsubmit = function(e){
    e.preventDefault();
    let itemName = document.getElementById("new-name").value;
    let itemPrice = document.getElementById("new-price").value;
    let itemImage = document.getElementById("new-image").value;
    if (editingItemId == null){
        addMenuItem(itemName, itemPrice, itemImage);
    }else{
        updateMenuItem(editingItemId, itemName, itemPrice, itemImage);
        editingItemId = null;
        let submitbtn = document.getElementById("submit-btn");
        if(submitbtn){
            submitbtn.innerText = "Add new Item";
            submitbtn.style.backgroundColor = "#1a3025";
        } 
    }

    document.getElementById("add-item-form").reset();
    loadMenuItems();
    let successmg = document.getElementById("add-success");
    successmg.innerText ="Action Completed Successfully";
    successmg.style.display ="block";
    setTimeout(function(){
        successmg.style.display="none";
    }, 3000);
};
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