import Map "mo:core/Map";
import Text "mo:core/Text";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // ========== TYPES ===========
  module Product {
    public type T = {
      id : Nat;
      name : Text;
      category : Text;
      description : Text;
      priceUSD : Nat; // price in cents
      features : [Text];
      inStock : Bool;
    };

    public func compare(p1 : T, p2 : T) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  type Product = Product.T;

  module CartItem {
    public type T = {
      productId : Nat;
      quantity : Nat;
    };

    public func compare(item1 : T, item2 : T) : Order.Order {
      Nat.compare(item1.productId, item2.productId);
    };
  };

  type CartItem = CartItem.T;

  module OrderRecord {
    public type T = {
      orderId : Nat;
      buyer : Principal;
      cartItems : [CartItem];
      totalPriceUSD : Nat;
      timestamp : Int;
    };

    public func compareByTimestamp(o1 : T, o2 : T) : Order.Order {
      Int.compare(o2.timestamp, o1.timestamp); // newest first
    };
  };
  type OrderRecord = OrderRecord.T;

  type Cart = [CartItem];

  public type UserProfile = {
    name : Text;
  };

  // ========== STATE ===========
  let products = Map.empty<Nat, Product>();
  let carts = Map.empty<Principal, Cart>();
  let orders = Map.empty<Principal, List.List<OrderRecord>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextProductId = 1;
  var nextOrderId = 1;

  // ========== COMPONENTS ===========
  // Authorization setup
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ========== USER PROFILE FUNCTIONS ===========
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ========== ADMIN FUNCTIONS ===========
  public shared ({ caller }) func addProduct(name : Text, category : Text, description : Text, priceUSD : Nat, features : [Text], inStock : Bool) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    let id = nextProductId;
    let product : Product = {
      id;
      name;
      category;
      description;
      priceUSD;
      features;
      inStock;
    };
    products.add(id, product);
    nextProductId += 1;
    id;
  };

  public shared ({ caller }) func updateProduct(productId : Nat, product : Product) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    if (not products.containsKey(productId)) {
      Runtime.trap("Product does not exist");
    };
    products.add(productId, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    if (not products.containsKey(productId)) {
      Runtime.trap("Product does not exist");
    };
    products.remove(productId);
  };

  // ========== SHOPPING CART FUNCTIONS ===========
  public shared ({ caller }) func addToCart(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };
    if (not products.containsKey(productId)) {
      Runtime.trap("Product does not exist");
    };
    if (quantity == 0) {
      Runtime.trap("Quantity must be greater than 0");
    };
    let currentCart = switch (carts.get(caller)) {
      case (null) { [] };
      case (?cart) { cart };
    };
    let updatedCart = List.empty<CartItem>();
    var found = false;
    for (item in currentCart.values()) {
      if (item.productId == productId) {
        updatedCart.add({
          productId;
          quantity;
        });
        found := true;
      } else {
        updatedCart.add(item);
      };
    };
    if (not found) {
      updatedCart.add({
        productId;
        quantity;
      });
    };
    carts.add(caller, updatedCart.toArray());
  };

  public shared ({ caller }) func removeFromCart(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };
    let currentCart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?cart) { cart };
    };
    let filteredCart = currentCart.filter(
      func(item) { item.productId != productId }
    );
    carts.add(caller, filteredCart);
  };

  public query ({ caller }) func getCart() : async Cart {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?cart) { cart };
    };
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };
    if (not carts.containsKey(caller)) {
      Runtime.trap("Cart is empty");
    };
    carts.remove(caller);
  };

  // ========== ORDER FUNCTIONS ===========
  public shared ({ caller }) func placeOrder() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };
    let cart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?cart) {
        if (cart.size() == 0) { Runtime.trap("Cart is empty") } else { cart };
      };
    };
    let totalPriceUSD = cart.foldLeft(
      0,
      func(total, item) {
        let product = switch (products.get(item.productId)) {
          case (null) { Runtime.trap("Product does not exist") };
          case (?prod) { prod };
        };
        total + (product.priceUSD * item.quantity);
      },
    );
    let orderId = nextOrderId;
    let timestamp = Time.now();
    let order : OrderRecord = {
      orderId;
      buyer = caller;
      cartItems = cart.sort();
      totalPriceUSD;
      timestamp;
    };
    let userOrders = switch (orders.get(caller)) {
      case (null) { List.empty<OrderRecord>() };
      case (?existingOrders) { existingOrders };
    };
    userOrders.add(order);
    orders.add(caller, userOrders);
    // Clear cart after placing order
    carts.remove(caller);
    nextOrderId += 1;
    orderId;
  };

  public query ({ caller }) func getMyOrders() : async [OrderRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };
    switch (orders.get(caller)) {
      case (null) { Runtime.trap("No orders") };
      case (?userOrders) { userOrders.toArray().sort(OrderRecord.compareByTimestamp) };
    };
  };

  // ========== PRODUCT QUERIES ===========
  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProduct(id : Nat) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getProductsByCategory(category : Text) : async [Product] {
    let filteredProducts = List.empty<Product>();
    for (product in products.values()) {
      if (product.category == category) {
        filteredProducts.add(product);
      };
    };
    filteredProducts.toArray().sort();
  };

  // ========== INITIALIZATION ===========
  // Add demo products on canister deployment
  public type DemoProduct = (Text, Text, Text, Nat, [Text], Bool);

  let demoProducts : [DemoProduct] = [
    (
      "Smart Blind Stick",
      "Assistive Tools",
      "A smart stick with ultrasonic sensors for obstacle detection",
      12999,
      ["Ultrasonic sensors", "Vibration feedback", "Lightweight design"],
      true,
    ),
    (
      "Adaptive Shoes",
      "Footwear",
      "Shoes with tactile patterns for navigation cues",
      5999,
      ["Tactile patterns", "Comfortable fit", "Durable material"],
      true,
    ),
    (
      "Smart Glasses",
      "Wearables",
      "Glasses with object recognition and voice assistance",
      19999,
      ["Object recognition", "Voice assistance", "Lightweight frame"],
      true,
    ),
    (
      "Braille Watch",
      "Wearables",
      "A watch with tactile Braille display for time reading",
      8999,
      ["Braille display", "Long battery life", "Water resistant"],
      true,
    ),
    (
      "Voice Navigation Device",
      "Assistive Tools",
      "Portable device for voice-guided navigation",
      14999,
      ["Voice navigation", "GPS integration", "Easy to use"],
      true,
    ),
    (
      "Smart Cane Attachment",
      "Assistive Tools",
      "Attachment for regular canes with smart features",
      4999,
      ["Easy attachment", "Smart features", "Lightweight"],
      true,
    ),
  ];

  // Seeding products is done in the first call to addProduct due to security risks of a public init function
};
