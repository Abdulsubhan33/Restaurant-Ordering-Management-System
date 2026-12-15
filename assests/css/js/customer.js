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
function placeOrder() {
    let name = document.getElementById("cust-name").value;
    let table = document.getElementById("cust-table").value;
    if (cart.length === 0) {
        alert("Your cart is empty");
        return;
    }
    else if (name === "" || table === "") {
        alert("Please enter name and table number");
        return;
    }

    let orders = getOrders();
    let newOrder = {
        orderId: "ORD-" + Date.now(),
        customerName: name,
        tableNumber: table,
        items: cart,
        status: "Pending",
        time: new Date().toLocaleTimeString()
    };

    orders.push(newOrder);
    saveOrders(orders);

    alert("Order Placed Successfully!");
    cart = [];
    updateCartUI();
    document.getElementById("cart-modal").style.display = "none";
}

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
                <span>🔥 ${cals}</span>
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