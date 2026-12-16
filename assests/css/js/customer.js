let menu = getMenu();
let cart = [];

function displayMenu(itemsToShow = menu){
    let menuDiv = document.getElementById("menu-list");
    menuDiv.innerHTML="";

    if(itemsToShow.length ===0){
        menuDiv.innerHTML=`<p style="color: #666; font-size: 18px;">No matching items found.</p>`;
        return;
    }
    for (let i = 0;i<itemsToShow.length;i++){
        let item = itemsToShow[i];
        let card = document.createElement("div");
        card.onclick = function(){
            openItemDetails(item.id);
        }
        card.innerHTML= `
         <img src="${item.image}" alt="${item.name}">
            <div class="card-content">
                <h3>${item.name}</h3>
                <p>Rs ${item.price}</p>
                <button onclick="event.stopPropagation(); addToCart(${item.id})">Add to Cart</button>
            </div>
            `;
            menuDiv.appendChild(card); 
    }}
    document.getElementById("search-input").oninput = function() {
    let query = this.value.toLowerCase().trim();
    let filteredMenu = [];

    for (let i = 0; i < menu.length; i++) {
        let nameMatch = menu[i].name.toLowerCase().includes(query);
        let categoryMatch = menu[i].category && menu[i].category.toLowerCase().includes(query);

        if (nameMatch || categoryMatch) {
            filteredMenu.push(menu[i]);
        }
    }

    displayMenu(filteredMenu);
;
}
 let toastTimeout;
function showToast(message) {
 
  let toast = document.getElementById("toast-notification");
  if (!toast) return;
  toast.innerText = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
toastTimeout = setTimeout(function() { toast.classList.remove("show"); }, 2500);
}

function addToCart(id) {
    let found = false;
    let addedItemName ="";
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id === id) {
            cart[i].qty++;
            addedItemName = cart[i].name;
            found = true;
        }
    }
    
    if (found === false) {
        for (let i = 0; i < menu.length; i++) {
            if (menu[i].id === id) {
                cart.push({ id: menu[i].id, name: menu[i].name, price: menu[i].price, qty: 1 });
                addedItemName = menu[i].name;
            }
        }
    }
    updateCartUI();
    if (addedItemName !==""){
        showToast(addedItemName + " added to cart!");
    }
}

function updateCartUI() {
    let cartItemsDiv = document.getElementById("cart-items");
    cartItemsDiv.innerHTML = "";
    let total = 0;
    let count = 0;

    for (let i = 0; i < cart.length; i++) {
        total = total + (cart[i].price * cart[i].qty);
        count = count + cart[i].qty;
        
        let p = document.createElement("p");
       p.innerHTML = `<span class="cart-item-info">${cart[i].name} - Rs ${cart[i].price * cart[i].qty}</span>
            <span class="cart-item-controls">
                <button class="qty-btn minus-btn" onclick="changeQty(${cart[i].id}, -1)">-</button>
                <span class="qty-count">${cart[i].qty}</span>
                <button class="qty-btn plus-btn" onclick="changeQty(${cart[i].id}, 1)">+</button>            </span>`;
        cartItemsDiv.appendChild(p);
    }

    document.getElementById("cart-total").innerText = total;
    document.getElementById("cart-count").innerText = count;
}
function changeQty(id, change) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id === id) {
            cart[i].qty += change;
            if (cart[i].qty <= 0) {
                removeFromCart(id);
                return;
            }
            break;
        }
    }
    updateCartUI();
}
function removeFromCart(id) {
    let newCart = [];
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id !== id) {
            newCart.push(cart[i]);
        }
    }
    cart = newCart;
    updateCartUI();
}
let lastKnownStatuses = {};

function placeOrder() {
    let user = typeof getCurrentCustomer === "function" ? getCurrentCustomer() : null;
    if (typeof getCurrentCustomer === "function" && !user) {
        document.getElementById("cart-modal").style.display = "none";
        openAuthModal("Please login or create an account to place your order.");
        return;
    }

    let name = document.getElementById("cust-name").value.trim() || (user ? user.name : "");
    let table = document.getElementById("cust-table").value.trim();
    if (cart.length === 0) {
        alert("Your cart is empty");
        return;
    } else if (name === "" || table === "") {
        alert("Please enter name and table number");
        return;
    }

    let orders = getOrders();
    let newOrder = {
        orderId: "ORD-" + Date.now(),
        customerName: name,
        customerEmail: user.email,
        tableNumber: table,
        items: cart,
        status: "Pending",
        createdAt: Date.now(),
        time: new Date().toLocaleTimeString()
    };

    lastKnownStatuses[newOrder.orderId] = "Pending";
    orders.push(newOrder);
    saveOrders(orders);

    showToast("Order placed! Moving to kitchen in 2s...");
    cart = [];
    updateCartUI();
    updateCustomerOrderTracker();
    document.getElementById("cart-modal").style.display = "none";
}

function updateCustomerOrderTracker() {
    let container = document.getElementById("live-tracker-container");
    if (!container) return;

    let user = typeof getCurrentCustomer === "function" ? getCurrentCustomer() : null;
    if (!user) {
        container.innerHTML = "";
        return;
    }

    let orders = getOrders();
    let now = Date.now();
    let activeKitchenCount = orders.filter(o => o.status === "Cooking" || o.status === "Ready").length;

    for (let i = 0; i < orders.length; i++) {
        let o = orders[i];
        if (o.customerEmail === user.email) {
            if (lastKnownStatuses[o.orderId] && lastKnownStatuses[o.orderId] !== o.status) {
                if (o.status === "Cooking") {
                    showToast(`Order ${o.orderId}: Your order is now Cooking!`);
                } else if (o.status === "Ready") {
                    showToast(`Order ${o.orderId}: Your order is Ready!`);
                } else if (o.status === "Served") {
                    showToast(`Order ${o.orderId}: Your order has been Served!`);
                }
            }
            lastKnownStatuses[o.orderId] = o.status;
        }
    }

    let myOrders = orders.filter(o =>
        o.customerEmail === user.email &&
        (o.status !== "Served" || (o.servedAt && (now - o.servedAt < 15000)))
    );

    if (myOrders.length === 0) {
        container.innerHTML = "";
        return;
    }

    let html = `<div class="tracker-wrapper"><h3>Your Live Orders</h3><div class="tracker-grid">`;

    for (let i = 0; i < myOrders.length; i++) {
        let ord = myOrders[i];
        let subText = "";

        if (ord.status === "Pending") {
            subText = activeKitchenCount >= 8
                ? "Order received! Your order is in the queue and will start cooking shortly..."
                : "Confirmed! Starting cooking in 2 seconds...";
        } else if (ord.status === "Cooking") {
            let leftSec = Math.max(0, Math.ceil((COOKING_TO_READY_MS - (now - (ord.cookingStartedAt || now))) / 1000));
            subText = `Your order is cooking! (~${Math.floor(leftSec / 60)}m ${leftSec % 60}s until Ready)`;
        } else if (ord.status === "Ready") {
            let leftSec = Math.max(0, Math.ceil((READY_TO_SERVED_MS - (now - (ord.readyAt || now))) / 1000));
            subText = `Your order is ready! Serving to Table ${ord.tableNumber} (~${Math.floor(leftSec / 60)}m ${leftSec % 60}s)`;
        } else if (ord.status === "Served") {
            subText = `Your order has been served to Table ${ord.tableNumber}! Enjoy your meal!`;
        }

        html += `
            <div class="tracker-card">
                <div class="tracker-top">
                    <strong>${ord.orderId} (Table ${ord.tableNumber})</strong>
                    <span class="tracker-badge status-${ord.status.toLowerCase()}">${ord.status}</span>
                </div>
                <div class="tracker-steps">
                    <span class="step ${["Pending","Cooking","Ready","Served"].includes(ord.status) ? "done" : ""}">1. Pending</span>
                    <span class="step ${["Cooking","Ready","Served"].includes(ord.status) ? "done" : ""}">2. Cooking</span>
                    <span class="step ${["Ready","Served"].includes(ord.status) ? "done" : ""}">3. Ready</span>
                    <span class="step ${ord.status === "Served" ? "done" : ""}">4. Served</span>
                </div>
                <p class="tracker-timer">${subText}</p>
            </div>
        `;
    }

    html += `</div></div>`;
    container.innerHTML = html;
}

window.addEventListener("storage", function(e) {
    if (e.key === "bitebox_orders") updateCustomerOrderTracker();
});
    document.getElementById("cart-btn").onclick = function() {
    document.getElementById("cart-modal").style.display = "block";
};
    document.getElementById("close-cart").onclick = function() {
    document.getElementById("cart-modal").style.display = "none";
};
    document.getElementById("place-order-btn").onclick = placeOrder;

displayMenu();
function openItemDetails(id) {
    let item = null;
    for (let i = 0; i < menu.length; i++) {
        if (menu[i].id == id) {
            item = menu[i];
            break;
        }
    }
    if (!item) return;

    let fallback = defaultMenu.find(d => d.id == item.id) || {};
    let desc = item.description || fallback.description || "Freshly prepared in the BiteBox kitchen using quality ingredients.";
    let prep = item.prepTime || fallback.prepTime || "10-15 mins";
    let cals = item.calories || fallback.calories || "450 kcal";
    let ingredients = item.ingredients || fallback.ingredients || ["Fresh House Ingredients", "Signature Seasoning"];
    let ingBadges = ingredients.map(ing => `<span class="ing-pill">${ing}</span>`).join("");

    let modal = document.getElementById("item-detail-modal");
    document.getElementById("item-detail-content").innerHTML = `
        <img src="${item.image}" alt="${item.name}" class="detail-img">
        <div class="detail-body">
            <div class="detail-header">
                <span class="detail-cat">${item.category || "Special"}</span>
                <span class="detail-price">Rs ${item.price}</span>
            </div>
            <h2>${item.name}</h2>
            <div class="detail-meta">
                <span>⏱ Prep: ${prep}</span>
                <span>${cals}</span>
            </div>
            <p class="detail-desc">${desc}</p>
            <h4>Ingredients</h4>
            <div class="ing-list">${ingBadges}</div>
            <button class="primary-modal-btn" onclick="addToCart(${item.id}); closeItemDetails();">Add to Cart - Rs ${item.price}</button>
            <button class="secondary-modal-btn" onclick="closeItemDetails()">Close</button>
        </div>
    `;
    modal.style.display = "flex";
}

function closeItemDetails() {
    document.getElementById("item-detail-modal").style.display = "none";
}

document.getElementById("item-detail-modal").onclick = function(e) {
    if (e.target.id === "item-detail-modal") closeItemDetails();
};
let isRegisterMode = false;

function renderCustomerAuthHeader() {
    let area = document.getElementById("cust-auth-area");
    if (!area) return;
    let user = getCurrentCustomer();
    if (user) {
        document.getElementById("cust-login-modal").style.display="none";
        area.innerHTML = `
            <span class="user-greeting">Hi, ${user.name.split(" ")[0]}</span>
            <button class="header-auth-btn" onclick="openCustomerHistory()">My Orders</button>
            <button class="header-auth-btn" onclick="handleCustomerLogout()">Logout</button>`;
        let nameInput = document.getElementById("cust-name");
        if (nameInput && !nameInput.value) nameInput.value = user.name;
    } else {
        area.innerHTML = `<button class="header-auth-btn" onclick="openAuthModal()">Customer Login</button>`;
        openAuthModal();
    }
    updateCustomerOrderTracker();
}

function openAuthModal(customMsg = "") {
    let modal = document.getElementById("cust-login-modal");
    let err = document.getElementById("auth-error");
    modal.style.display = "flex";
    if (customMsg) {
        err.innerText = customMsg;
        err.style.display = "block";
    } else {
        err.style.display = "none";
    }
}

function handleCustomerLogout() {
    logoutCustomer();
    isRegisterMode =false;
    document.getElementById("auth-mode-title").innerText = "Cusotmer Login";
    document.getElementById("auth-name").style.display = "none";
    document.getElementById("auth-name").required ="false";
    document.getElementById("auth-submit-btn").innerText = "Login";
    document.getElementById("auth-toggle-text").innerText = "Don't have an account?";
    document.getElementById("auth-toggle-link").innerText = "Create Account";
    renderCustomerAuthHeader();
    showToast("Logged out.");
}
document.getElementById("auth-toggle-link").onclick = function(e) {
    e.preventDefault();
    isRegisterMode = !isRegisterMode;
    document.getElementById("auth-mode-title").innerText = isRegisterMode ? "Create Account" : "Customer Login";
    document.getElementById("auth-name").style.display = isRegisterMode ? "block" : "none";
    document.getElementById("auth-name").required = isRegisterMode;
    document.getElementById("auth-submit-btn").innerText = isRegisterMode ? "Sign Up" : "Login";
    document.getElementById("auth-toggle-text").innerText = isRegisterMode ? "Already have an account?" : "Don't have an account?";
    document.getElementById("auth-toggle-link").innerText = isRegisterMode ? "Login" : "Create Account";
    document.getElementById("auth-error").style.display = "none";
};
document.getElementById("cust-auth-form").onsubmit = function(e) {
    e.preventDefault();
    let name = document.getElementById("auth-name").value;
    let email = document.getElementById("auth-email").value;
    let pass = document.getElementById("auth-pass").value;
    let err = document.getElementById("auth-error");

    let res = isRegisterMode ? registerCustomer(name, email, pass) : loginCustomer(email, pass);
    if (!res.ok) {
        err.innerText = res.msg;
        err.style.display = "block";
        return;
    }

    document.getElementById("cust-login-modal").style.display = "none";
    document.getElementById("cust-auth-form").reset();
    renderCustomerAuthHeader();
    showToast("Welcome, " + res.user.name + "!");
};

renderCustomerAuthHeader();
function openCustomerHistory() {
    let user = getCurrentCustomer();
    if (!user) {
        openAuthModal("Please login to view your order history.");
        return;
    }

    document.getElementById("history-user-email").innerText = user.email;
    let listDiv = document.getElementById("cust-history-list");
    let allOrders = getOrders();
    let myOrders = allOrders
        .filter(o => o.customerEmail && o.customerEmail.toLowerCase() === user.email.toLowerCase())
        .reverse();

    if (myOrders.length === 0) {
        listDiv.innerHTML = `<p class="empty-history">You haven't placed any orders yet.</p>`;
    } else {
        let html = "";
        for (let i = 0; i < myOrders.length; i++) {
            let ord = myOrders[i];
            let total = 0;
            let itemsHtml = "";

            for (let j = 0; j < ord.items.length; j++) {
                let it = ord.items[j];
                let sub = it.price * it.qty;
                total += sub;
                itemsHtml += `
                    <div class="history-item-row">
                        <span>${it.qty}x ${it.name}</span>
                        <span>Rs ${sub}</span>
                    </div>
                `;
            }

            html += `
                <div class="history-order-card">
                    <div class="history-order-header">
                        <div>
                            <strong>${ord.orderId}</strong>
                            <span class="history-meta">Table ${ord.tableNumber} • ${ord.time}</span>
                        </div>
                        <span class="tracker-badge status-${ord.status.toLowerCase()}">${ord.status}</span>
                    </div>
                    <div class="history-items-list">${itemsHtml}</div>
                    <div class="history-order-footer">
                        <strong>Total: Rs ${total}</strong>
                        <button class="reorder-btn" onclick="reorderPastOrder('${ord.orderId}')">Reorder</button>
                    </div>
                </div>
            `;
        }
        listDiv.innerHTML = html;
    }

    document.getElementById("cust-history-modal").style.display = "flex";
}

function closeCustomerHistory() {
    document.getElementById("cust-history-modal").style.display = "none";
}

function reorderPastOrder(orderId) {
    let orders = getOrders();
    let target = orders.find(o => o.orderId === orderId);
    if (!target) return;

    for (let i = 0; i < target.items.length; i++) {
        let pastItem = target.items[i];
        let existingInCart = cart.find(c => c.id === pastItem.id);
        if (existingInCart) {
            existingInCart.qty += pastItem.qty;
        } else {
            cart.push({
                id: pastItem.id,
                name: pastItem.name,
                price: pastItem.price,
                qty: pastItem.qty
            });
        }
    }

    updateCartUI();
    closeCustomerHistory();
    document.getElementById("cart-modal").style.display = "block";
    showToast("Items added to your cart!");
}

document.getElementById("close-history-modal").onclick = closeCustomerHistory;

document.getElementById("cust-history-modal").onclick = function(e) {
    if (e.target.id === "cust-history-modal") closeCustomerHistory();
};