let defaultMenu = [
    {id : 1, name: "Smoked chicken Burger", price: 1200,image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500", category:"Burgers",prepTime: "12 mins", calories: "680 kcal",
        description: "Char-grilled smoky chicken fillet layered with aged cheddar, caramelized onions, and house chipotle aioli.",
        ingredients: ["Smoked Chicken Patty", "Brioche Bun", "Aged Cheddar", "Caramelized Onions", "Iceberg Lettuce", "Chipotle Mayo"]},
    {id : 2, name: "Chicken Fajita Pizza", price: 1000,image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500", category:"Pizza",prepTime: "15 mins", calories: "820 kcal",
        description: "Hand-tossed crust topped with spiced fajita chicken, bell peppers, jalapenos, and stretchy mozzarella.",
        ingredients: ["Pizza Dough", "Fajita Chicken", "Mozzarella Cheese", "Bell Peppers", "Red Onions", "Jalapenos", "Herb Tomato Sauce"]},
    {id : 3, name: "Pizza fries", price: 150, image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500", category:"Sides",prepTime: "8 mins", calories: "450 kcal",
        description: "Crispy golden fries smothered in marinara sauce, melted mozzarella, olives, and oregano.",
        ingredients: ["Crispy Fries", "Marinara Sauce", "Mozzarella", "Black Olives", "Oregano"]},
    {id : 4, name: "Crispy cheese chicken Burger", price: 1500,image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500", category:"Burgers",prepTime: "14 mins", calories: "790 kcal",
        description: "Extra-crunchy fried chicken breast stuffed with molten cheese, pickles, and creamy garlic sauce.",
        ingredients: ["Crispy Chicken Fillet", "Molten Cheese Core", "Toasted Sesame Bun", "Dill Pickles", "Garlic Mayo"]},
    {id : 5, name: "Chicken Tikka Pizza", price: 900,  image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500",category:"Pizza",prepTime: "15 mins", calories: "800 kcal",
        description: "Traditional smoky tikka-marinated chicken chunks baked with onions and rich mozzarella.",
        ingredients: ["Pizza Crust", "Chicken Tikka Chunks", "Mozzarella", "Red Onions", "Tikka Masala Glaze"]},
    {id : 6, name: "Blueberry Soda", price: 120, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500",category:"Drinks",prepTime: "3 mins", calories: "140 kcal",
        description: "Sparkling chilled soda infused with crushed wild blueberries, fresh mint, and a squeeze of lime.",
        ingredients: ["Sparkling Water", "Blueberry Compote", "Fresh Mint Leaves", "Lime Juice", "Crushed Ice"]},
    {id : 7, name: "Vegetable Roll", price: 250, image: "https://www.budgetbytes.com/wp-content/uploads/2011/11/Vegetable-Egg-Rolls-Front-Plated.jpg", category:"Sides",prepTime: "7 mins", calories: "310 kcal",
        description: "Crispy golden pastry rolls packed with seasoned julienned cabbage, carrots, and sweet chili dip.",
        ingredients: ["Crispy Pastry Wrap", "Shredded Cabbage", "Carrots", "Spring Onions", "Soy & Garlic Seasoning", "Sweet Chili Dip"]}
];
function  setupDatabase(){
    if (localStorage.getItem("bitebox_menu")==null){
        localStorage.setItem("bitebox_menu", JSON.stringify(defaultMenu));
    }
    if (localStorage.getItem("bitebox_orders")==null){
        localStorage.setItem("bitebox_orders", JSON.stringify([]));
    }
}
function getMenu(){
    let menustring = localStorage.getItem("bitebox_menu");
    if (menustring == null){
        return defaultMenu;
    }
    return JSON.parse(menustring);
}
function getOrders(){
    let orderstring = localStorage.getItem("bitebox_orders");
        if (orderstring == null){
        return [];
    }
    return JSON.parse(orderstring);
} 
function saveOrders(ordersarray){
    let orderstring = JSON.stringify(ordersarray);
    localStorage.setItem("bitebox_orders", orderstring);
}
function clearDatabase(){
    localStorage.removeItem("bitebox_menu");
    localStorage.removeItem("bitebox_orders");
    alert("Database is cleared.")
}
setupDatabase();
function addMenuItem(name, price, imageUrl){
    let menu = getMenu();
    let newItem = {
        id: Date.now(),
        name: name,
        price: price,
        image: imageUrl,
    };
    menu.push(newItem);
    localStorage.setItem("bitebox_menu", JSON.stringify(menu)
    );
}
function deleteMenuItem(id){
    let menu = getMenu();
    let newMneu = [];
    for (let i = 0; i< menu.length; i++){
        if (menu[i].id !=id){
            newMneu.push(menu[i]);
        }
    }
    localStorage.setItem("bitebox_menu", JSON.stringify(newMneu));
}
function updateMenuItem(id, name, price, imageUrl){
    let menu = getMenu();
    for(let i = 0; i < menu.length; i++){
        if(menu[i].id ==id){
            menu[i].name =name;
            menu[i].price =price;
            menu[i].image =imageUrl;
        }
    }
    localStorage.setItem("bitebox_menu",JSON.stringify(menu));
}
function setupCustomerAuth() {
    if (localStorage.getItem("bitebox_customers") == null) {
        let demoUsers = [
            { name: "Ali Khan", email: "ali@bitebox.com", password: "1234" }
        ];
        localStorage.setItem("bitebox_customers", JSON.stringify(demoUsers));
    }
}
setupCustomerAuth();

function registerCustomer(name, email, password) {
    let users = JSON.parse(localStorage.getItem("bitebox_customers")) || [];
    for (let i = 0; i < users.length; i++) {
        if (users[i].email.toLowerCase() === email.toLowerCase()) {
            return { ok: false, msg: "Email already registered. Please login." };
        }
    }
    let newUser = { name: name.trim(), email: email.trim().toLowerCase(), password: password };
    users.push(newUser);
    localStorage.setItem("bitebox_customers", JSON.stringify(users));
    localStorage.setItem("bitebox_current_user", JSON.stringify(newUser));
    return { ok: true, user: newUser };
}

function loginCustomer(email, password) {
    let users = JSON.parse(localStorage.getItem("bitebox_customers")) || [];
    for (let i = 0; i < users.length; i++) {
        if (users[i].email.toLowerCase() === email.trim().toLowerCase() && users[i].password === password) {
            localStorage.setItem("bitebox_current_user", JSON.stringify(users[i]));
            return { ok: true, user: users[i] };
        }
    }
    return { ok: false, msg: "Invalid email or password." };
}

function getCurrentCustomer() {
    let data = localStorage.getItem("bitebox_current_user");
    return data ? JSON.parse(data) : null;
}

function logoutCustomer() {
    localStorage.removeItem("bitebox_current_user");
}
let isRegisterMode = false;

function renderCustomerAuthHeader() {
    let area = document.getElementById("cust-auth-area");
    if (!area) return;
    let user = getCurrentCustomer();
    if (user) {
        area.innerHTML = `
            <span class="user-greeting">Hi, ${user.name.split(" ")[0]}</span>
            <button class="header-auth-btn" onclick="handleCustomerLogout()">Logout</button>
        `;
        let nameInput = document.getElementById("cust-name");
        if (nameInput && !nameInput.value) nameInput.value = user.name;
    } else {
        area.innerHTML = `<button class="header-auth-btn" onclick="openAuthModal()">Customer Login</button>`;
    }
    if (typeof updateCustomerOrderTracker === "function") updateCustomerOrderTracker();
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

document.getElementById("close-auth-modal").onclick = function() {
    document.getElementById("cust-login-modal").style.display = "none";
};

renderCustomerAuthHeader();
const PENDING_TO_COOKING_MS = 2 * 1000;
const COOKING_TO_READY_MS = 8 * 60 * 1000;
const READY_TO_SERVED_MS = 2 * 60 * 1000;
const MAX_ACTIVE_KITCHEN_SLOTS = 8;

function processOrderQueue() {
    let orders = getOrders();
    if (!orders || orders.length === 0) return;

    let now = Date.now();
    let changed = false;

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].status === "Ready") {
            if (!orders[i].readyAt) orders[i].readyAt = now;
            if (now - orders[i].readyAt >= READY_TO_SERVED_MS) {
                orders[i].status = "Served";
                changed = true;
            }
        }
    }

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].status === "Cooking") {
            if (!orders[i].cookingStartedAt) orders[i].cookingStartedAt = now;
            if (now - orders[i].cookingStartedAt >= COOKING_TO_READY_MS) {
                orders[i].status = "Ready";
                orders[i].readyAt = now;
                changed = true;
            }
        }
    }

    let activeCount = 0;
    for (let i = 0; i < orders.length; i++) {
        if (orders[i].status === "Cooking" || orders[i].status === "Ready") {
            activeCount++;
        }
    }

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].status === "Pending") {
            if (!orders[i].createdAt) orders[i].createdAt = now;
            if (activeCount < MAX_ACTIVE_KITCHEN_SLOTS && (now - orders[i].createdAt >= PENDING_TO_COOKING_MS)) {
                orders[i].status = "Cooking";
                orders[i].cookingStartedAt = now;
                activeCount++;
                changed = true;
            }
        }
    }

    if (changed) {
        saveOrders(orders);
        if (typeof loadOrders === "function") loadOrders();
        if (typeof loadSales === "function" && document.getElementById("sales-section")?.style.display === "block") {
            loadSales();
        }
    }

    if (typeof updateCustomerOrderTracker === "function") {
        updateCustomerOrderTracker();
    }
}

setInterval(processOrderQueue, 1000);