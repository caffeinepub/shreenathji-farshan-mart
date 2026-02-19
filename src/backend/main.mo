import Array "mo:core/Array";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Float "mo:core/Float";
import Int "mo:core/Int";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  include MixinStorage();

  // Types
  public type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    image : Storage.ExternalBlob;
    category : Text;
  };

  public type ProductInput = {
    name : Text;
    description : Text;
    price : Float;
    image : Storage.ExternalBlob;
    category : Text;
  };

  public type ProductUpdate = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    image : ?Storage.ExternalBlob;
    category : Text;
  };

  public type Review = {
    id : Nat;
    productId : Nat;
    reviewer : Principal;
    reviewerName : Text;
    rating : Nat;
    comment : Text;
    createdAt : Time.Time;
  };

  public type ReviewInput = {
    rating : Nat;
    comment : Text;
  };

  public type CartItem = {
    product : Product;
    quantity : Nat;
  };

  public type WishlistItem = {
    product : Product;
    addedAt : Time.Time;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    phoneNumber : Text;
    address : Text;
    deliveryAddresses : [Text];
  };

  public type Order = {
    id : Nat;
    customer : Principal;
    customerName : Text;
    items : [OrderItem];
    totalAmount : Float;
    status : OrderStatus;
    deliveryAddress : Text;
    paymentMethod : Text;
    createdAt : Time.Time;
  };

  public type OrderItem = {
    product : Product;
    quantity : Nat;
    price : Float;
  };

  public type OrderStatus = {
    #pending;
    #processing;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type Category = {
    id : Nat;
    name : Text;
  };

  public type Rating = {
    productId : Nat;
    user : Principal;
    rating : Nat;
    createdAt : Time.Time;
  };

  // State variables
  var nextProductId = 1;
  var nextCategoryId = 1;
  var nextReviewId = 1;
  var nextOrderId = 1;

  let products = Map.empty<Nat, Product>();
  let categories = Map.empty<Nat, Category>();
  let reviews = Map.empty<Nat, Review>();
  let productReviews = Map.empty<Nat, List.List<Nat>>();
  let ratings = Map.empty<Text, Rating>(); // Key: "{productId}:{user}"
  let productRatings = Map.empty<Nat, List.List<Nat>>();
  let carts = Map.empty<Principal, List.List<CartItem>>();
  let wishlists = Map.empty<Principal, Set.Set<Nat>>();
  let profiles = Map.empty<Principal, UserProfile>();
  let orders = Map.empty<Nat, Order>();
  let userOrders = Map.empty<Principal, List.List<Nat>>();

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper functions
  func requireAdmin(caller : Principal) {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
  };

  func requireUser(caller : Principal) {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
  };

  func getRatingKey(productId : Nat, user : Principal) : Text {
    productId.toText() # ":" # user.toText();
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    requireUser(caller);
    profiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    requireUser(caller);
    profiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  // Product Management (Admin only)
  public query func getProducts() : async [Product] {
    let iter = products.values();
    Array.fromIter(iter);
  };

  public query func getProduct(id : Nat) : async ?Product {
    products.get(id);
  };

  public shared ({ caller }) func addProduct(input : ProductInput) : async Nat {
    requireAdmin(caller);

    let product = {
      id = nextProductId;
      name = input.name;
      description = input.description;
      price = input.price;
      image = input.image;
      category = input.category;
    };

    products.add(product.id, product);
    let productId = nextProductId;
    nextProductId += 1;
    productId;
  };

  public shared ({ caller }) func updateProduct(update : ProductUpdate) : async () {
    requireAdmin(caller);

    switch (products.get(update.id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existing) {
        let updated = {
          id = update.id;
          name = update.name;
          description = update.description;
          price = update.price;
          image = switch (update.image) {
            case (null) { existing.image };
            case (?img) { img };
          };
          category = update.category;
        };
        products.add(update.id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    requireAdmin(caller);
    products.remove(id);
  };

  // Rating System (Authenticated users only)
  public shared ({ caller }) func rateProduct(productId : Nat, rating : Nat) : async () {
    requireUser(caller);

    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        let key = getRatingKey(productId, caller);
        let ratingRecord = {
          productId = productId;
          user = caller;
          rating = rating;
          createdAt = Time.now();
        };
        ratings.add(key, ratingRecord);

        // Update product ratings list
        let existingRatings = switch (productRatings.get(productId)) {
          case (null) { List.empty<Nat>() };
          case (?list) { list };
        };
        existingRatings.add(rating);
        productRatings.add(productId, existingRatings);
      };
    };
  };

  public query func getProductRating(productId : Nat) : async { average : Float; count : Nat } {
    let ratingsList = switch (productRatings.get(productId)) {
      case (null) { return { average = 0.0; count = 0 } };
      case (?list) { list };
    };

    let ratingsArray = ratingsList.toArray();
    if (ratingsArray.size() == 0) {
      return { average = 0.0; count = 0 };
    };

    var sum = 0;
    for (rating in ratingsArray.values()) {
      sum += rating;
    };

    let natCount = ratingsArray.size();
    let count : Int = natCount.toInt();
    let average = sum.toFloat() / count.toFloat();

    { average = average; count = natCount };
  };

  public query ({ caller }) func hasUserRatedProduct(productId : Nat) : async Bool {
    requireUser(caller);
    let key = getRatingKey(productId, caller);
    switch (ratings.get(key)) {
      case (null) { false };
      case (?_) { true };
    };
  };

  // Review System (Authenticated users only)
  public shared ({ caller }) func addReview(productId : Nat, input : ReviewInput) : async () {
    requireUser(caller);

    if (input.rating < 1 or input.rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        let userProfile = profiles.get(caller);
        let reviewerName = switch (userProfile) {
          case (null) { "Anonymous" };
          case (?profile) { profile.name };
        };

        let review = {
          id = nextReviewId;
          productId = productId;
          reviewer = caller;
          reviewerName = reviewerName;
          rating = input.rating;
          comment = input.comment;
          createdAt = Time.now();
        };

        reviews.add(nextReviewId, review);

        // Update product reviews list
        let existingReviews = switch (productReviews.get(productId)) {
          case (null) { List.empty<Nat>() };
          case (?list) { list };
        };
        existingReviews.add(nextReviewId);
        productReviews.add(productId, existingReviews);

        nextReviewId += 1;
      };
    };
  };

  public query func getReviews(productId : Nat, page : Nat, pageSize : Nat) : async [Review] {
    let reviewIds = switch (productReviews.get(productId)) {
      case (null) { return [] };
      case (?list) { list.toArray() };
    };

    let start = page * pageSize;
    let end = Nat.min(start + pageSize, reviewIds.size());

    if (start >= reviewIds.size()) {
      return [];
    };

    Array.tabulate<Review>(
      end - start,
      func(i) {
        switch (reviews.get(reviewIds[start + i])) {
          case (null) { Runtime.trap("Review not found") };
          case (?review) { review };
        };
      },
    );
  };

  public query func getProductReviewCount(productId : Nat) : async Nat {
    switch (productReviews.get(productId)) {
      case (null) { 0 };
      case (?list) { list.size() };
    };
  };

  // Cart Management (Authenticated users only)
  public shared ({ caller }) func addToCart(productId : Nat, quantity : Nat) : async () {
    requireUser(caller);

    if (quantity == 0) {
      Runtime.trap("Quantity must be greater than 0");
    };

    let product = switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?p) { p };
    };

    let cartItems = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?items) { items };
    };

    // Check if product already in cart
    var found = false;
    let updatedCart = cartItems.map<CartItem, CartItem>(
      func(item) {
        if (item.product.id == productId) {
          found := true;
          { product = item.product; quantity = item.quantity + quantity };
        } else {
          item;
        };
      }
    );

    let finalCart = if (not found) {
      cartItems.add({ product = product; quantity = quantity });
      cartItems;
    } else {
      updatedCart;
    };

    carts.add(caller, finalCart);
  };

  public shared ({ caller }) func removeFromCart(productId : Nat) : async () {
    requireUser(caller);

    let cartItems = switch (carts.get(caller)) {
      case (null) { return };
      case (?items) { items };
    };

    carts.add(caller, cartItems.filter(func(item) { item.product.id != productId }));
  };

  public shared ({ caller }) func updateCartQuantity(productId : Nat, quantity : Nat) : async () {
    requireUser(caller);

    if (quantity == 0) {
      return await removeFromCart(productId);
    };

    let cartItems = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?items) { items };
    };

    let updatedCart = cartItems.map<CartItem, CartItem>(
      func(item) {
        if (item.product.id == productId) {
          { product = item.product; quantity = quantity };
        } else {
          item;
        };
      }
    );

    carts.add(caller, updatedCart);
  };

  public query ({ caller }) func getCart() : async [CartItem] {
    requireUser(caller);

    switch (carts.get(caller)) {
      case (null) { [] };
      case (?items) { items.toArray() };
    };
  };

  public query ({ caller }) func getCartTotal() : async Float {
    requireUser(caller);

    let cartItems = switch (carts.get(caller)) {
      case (null) { return 0.0 };
      case (?items) { items };
    };

    var total = 0.0;
    for (item in cartItems.values()) {
      let quantityInt = item.quantity.toInt();
      total += item.product.price * quantityInt.toFloat();
    };
    total;
  };

  public shared ({ caller }) func clearCart() : async () {
    requireUser(caller);
    carts.remove(caller);
  };

  // Wishlist Management (Authenticated users only)
  public shared ({ caller }) func addToWishlist(productId : Nat) : async () {
    requireUser(caller);

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        let wishlist = switch (wishlists.get(caller)) {
          case (null) { Set.empty<Nat>() };
          case (?w) { w };
        };
        wishlist.add(productId);
        wishlists.add(caller, wishlist);
      };
    };
  };

  public shared ({ caller }) func removeFromWishlist(productId : Nat) : async () {
    requireUser(caller);

    let wishlist = switch (wishlists.get(caller)) {
      case (null) { return };
      case (?w) { w };
    };

    wishlist.remove(productId);
    wishlists.add(caller, wishlist);
  };

  public query ({ caller }) func getWishlist() : async [Product] {
    requireUser(caller);

    let wishlist = switch (wishlists.get(caller)) {
      case (null) { return [] };
      case (?w) { w };
    };

    let productIds = wishlist.toArray();
    productIds.map<Nat, Product>(
      func(id) {
        switch (products.get(id)) {
          case (null) { Runtime.trap("Product not found in wishlist") };
          case (?product) { product };
        };
      }
    );
  };

  public query ({ caller }) func isInWishlist(productId : Nat) : async Bool {
    requireUser(caller);

    let wishlist = switch (wishlists.get(caller)) {
      case (null) { return false };
      case (?w) { w };
    };

    wishlist.contains(productId);
  };

  // Order Management
  public shared ({ caller }) func createOrder(deliveryAddress : Text, paymentMethod : Text) : async Nat {
    requireUser(caller);

    let cartItems = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?items) {
        if (items.size() == 0) {
          Runtime.trap("Cart is empty");
        };
        items;
      };
    };

    let userProfile = profiles.get(caller);
    let customerName = switch (userProfile) {
      case (null) { "Unknown" };
      case (?profile) { profile.name };
    };

    var totalAmount = 0.0;
    let orderItems = cartItems.map<CartItem, OrderItem>(
        func(item) {
          let quantityInt = item.quantity.toInt();
          let itemTotal = item.product.price * quantityInt.toFloat();
          totalAmount += itemTotal;
          {
            product = item.product;
            quantity = item.quantity;
            price = item.product.price;
          };
        }
      ).toArray();

    let order = {
      id = nextOrderId;
      customer = caller;
      customerName = customerName;
      items = orderItems;
      totalAmount = totalAmount;
      status = #pending;
      deliveryAddress = deliveryAddress;
      paymentMethod = paymentMethod;
      createdAt = Time.now();
    };

    orders.add(nextOrderId, order);

    // Update user orders
    let existingOrders = switch (userOrders.get(caller)) {
      case (null) { List.empty<Nat>() };
      case (?list) { list };
    };
    existingOrders.add(nextOrderId);
    userOrders.add(caller, existingOrders);

    // Clear cart
    carts.remove(caller);

    let orderId = nextOrderId;
    nextOrderId += 1;
    orderId;
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    requireUser(caller);

    let orderIds = switch (userOrders.get(caller)) {
      case (null) { return [] };
      case (?list) { list.toArray() };
    };

    orderIds.map<Nat, Order>(
      func(id) {
        switch (orders.get(id)) {
          case (null) { Runtime.trap("Order not found") };
          case (?order) { order };
        };
      }
    );
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async ?Order {
    requireUser(caller);

    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        if (order.customer != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order;
      };
    };
  };

  // Admin Order Management
  public query ({ caller }) func getAllOrders() : async [Order] {
    requireAdmin(caller);
    let iter = orders.values();
    Array.fromIter(iter);
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    requireAdmin(caller);

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updated = {
          id = order.id;
          customer = order.customer;
          customerName = order.customerName;
          items = order.items;
          totalAmount = order.totalAmount;
          status = status;
          deliveryAddress = order.deliveryAddress;
          paymentMethod = order.paymentMethod;
          createdAt = order.createdAt;
        };
        orders.add(orderId, updated);
      };
    };
  };

  // Admin User Management
  public query ({ caller }) func getAllUsers() : async [Principal] {
    requireAdmin(caller);
    let iter = profiles.keys();
    Array.fromIter(iter);
  };

  public query ({ caller }) func getUserDetails(user : Principal) : async ?UserProfile {
    requireAdmin(caller);
    profiles.get(user);
  };

  // Category Management (Admin only)
  public query func getCategories() : async [Category] {
    let iter = categories.values();
    Array.fromIter(iter);
  };

  public shared ({ caller }) func addCategory(name : Text) : async Nat {
    requireAdmin(caller);

    let category = {
      id = nextCategoryId;
      name = name;
    };

    categories.add(category.id, category);
    let categoryId = nextCategoryId;
    nextCategoryId += 1;
    categoryId;
  };

  public shared ({ caller }) func deleteCategory(id : Nat) : async () {
    requireAdmin(caller);
    categories.remove(id);
  };
};
