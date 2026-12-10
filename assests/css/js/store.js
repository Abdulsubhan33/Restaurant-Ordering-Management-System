let defaultMenu = [
    {id : 1, name: "Smoked chicken Burger", price: 1200, category:"Burgers"},
    {id : 2, name: "Chicken Fajita Pizza", price: 1000, category:"Pizza"},
    {id : 3, name: "Pizza fries", price: 150, category:"Sides"},
    {id : 4, name: "Crispy cheese chicken Burger", price: 1500, category:"Burgers"},
    {id : 5, name: "Chicken Tikka Pizza", price: 900, category:"Pizza"},
    {id : 6, name: "Blueberry Soda", price: 120, category:"Drinks"},
];
function  setupDatabase(){
    if (localStorage.getItem("bitebox_menu")==null){
        localStorage.setItem("bitebox_menu" , JSON.stringify(defaultMenu));
    }
    if (localStorage.getItem("bitebox_orders")==null){
        localStorage.setItem("bitebox_orders", JSON.stringify([]));
    }
}
function getMenu(){
    let menustring = localStorage.getItem("biteboxmenu");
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
