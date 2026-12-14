let defaultMenu = [
    {id : 1, name: "Smoked chicken Burger", price: 1200,image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500", category:"Burgers"},
    {id : 2, name: "Chicken Fajita Pizza", price: 1000,image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500", category:"Pizza"},
    {id : 3, name: "Pizza fries", price: 150, image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500", category:"Sides"},
    {id : 4, name: "Crispy cheese chicken Burger", price: 1500,image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500", category:"Burgers"},
    {id : 5, name: "Chicken Tikka Pizza", price: 900,  image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500",category:"Pizza"},
    {id : 6, name: "Blueberry Soda", price: 120, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500",category:"Drinks"},
    {id : 7, name: "Vegetable Roll", price: 250, image: "https://www.budgetbytes.com/wp-content/uploads/2011/11/Vegetable-Egg-Rolls-Front-Plated.jpg", category:"Sides"}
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
