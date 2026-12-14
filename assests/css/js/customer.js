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
        card.innerHTML= `
         <img src="${item.image}" alt="${item.name}">
            <div class="card-content">
                <h3>${item.name}</h3>
                <p>Rs ${item.price}</p>
                <button onclick="addToCart(${item.id})">Add to Cart</button>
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