let menu = getMenu();
let cart = [];

function displayMenu(){
    let menuDiv = document.getElementById("menu-list");
    menuDiv.innerHTML="";

    for (let i = 0;i<menu.length;i++){
        let item = menu[i];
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
    }
}

function addToCart(id) {
    let found = false;
    
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id === id) {
            cart[i].qty++;
            found = true;
        }
    }
    
    if (found === false) {
        for (let i = 0; i < menu.length; i++) {
            if (menu[i].id === id) {
                cart.push({ id: menu[i].id, name: menu[i].name, price: menu[i].price, qty: 1 });
            }
        }
    }
    updateCartUI();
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
        p.innerText = cart[i].name + " x" + cart[i].qty + " - Rs " + (cart[i].price * cart[i].qty);
        cartItemsDiv.appendChild(p);
    }

    document.getElementById("cart-total").innerText = total;
    document.getElementById("cart-count").innerText = count;
}

function placeOrder() {
    let name = document.getElementById("cust-name").value;
    let table = document.getElementById("cust-table").value;

    if (name === "" || table === "") {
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