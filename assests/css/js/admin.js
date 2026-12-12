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
    if (sectionName === 'kitchen') {
        document.getElementById("kitchen-section").style.display = "block";
    } else if (sectionName === 'history') {
        document.getElementById("history-section").style.display = "block";
    } else if (sectionName === 'menu') {
        document.getElementById("menu-section").style.display = "block";
        loadMenuItems();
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
function editItem(id){
    let menu = getMenu();
    for  (let i = 0; i < menu.length; i++) {
        if (menu[i].id == id) {
            document.getElementById("new-name").value = menu[i].name;
            document.getElementById("new-price").value = menu[i].price;
            document.getElementById("new-image").value = menu[i].image;
            
            editingItemId = id;
            
            let submitBtn = document.getElementById("submit-btn");
            if(submitBtn) {
                submitBtn.innerText = "Update Item";
                submitBtn.style.backgroundColor = "#d97736";
            }
            window.scrollTo(0, 0); 
            break;
        }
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
