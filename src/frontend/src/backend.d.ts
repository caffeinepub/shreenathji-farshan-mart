import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface UserProfile {
    name: string;
    email: string;
    address: string;
    phoneNumber: string;
    deliveryAddresses: Array<string>;
}
export interface ProductInput {
    name: string;
    description: string;
    category: string;
    image: ExternalBlob;
    price: number;
}
export type Time = bigint;
export interface Category {
    id: bigint;
    name: string;
}
export interface ProductUpdate {
    id: bigint;
    name: string;
    description: string;
    category: string;
    image?: ExternalBlob;
    price: number;
}
export interface OrderItem {
    quantity: bigint;
    price: number;
    product: Product;
}
export interface Order {
    id: bigint;
    customerName: string;
    status: OrderStatus;
    deliveryAddress: string;
    paymentMethod: string;
    customer: Principal;
    createdAt: Time;
    totalAmount: number;
    items: Array<OrderItem>;
}
export interface CartItem {
    quantity: bigint;
    product: Product;
}
export interface ReviewInput {
    comment: string;
    rating: bigint;
}
export interface Review {
    id: bigint;
    createdAt: Time;
    productId: bigint;
    reviewerName: string;
    comment: string;
    rating: bigint;
    reviewer: Principal;
}
export interface Product {
    id: bigint;
    name: string;
    description: string;
    category: string;
    image: ExternalBlob;
    price: number;
}
export enum OrderStatus {
    shipped = "shipped",
    cancelled = "cancelled",
    pending = "pending",
    delivered = "delivered",
    processing = "processing"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCategory(name: string): Promise<bigint>;
    addProduct(input: ProductInput): Promise<bigint>;
    addReview(productId: bigint, input: ReviewInput): Promise<void>;
    addToCart(productId: bigint, quantity: bigint): Promise<void>;
    addToWishlist(productId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearCart(): Promise<void>;
    createOrder(deliveryAddress: string, paymentMethod: string): Promise<bigint>;
    deleteCategory(id: bigint): Promise<void>;
    deleteProduct(id: bigint): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getAllUsers(): Promise<Array<Principal>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItem>>;
    getCartTotal(): Promise<number>;
    getCategories(): Promise<Array<Category>>;
    getMyOrders(): Promise<Array<Order>>;
    getOrder(orderId: bigint): Promise<Order | null>;
    getProduct(id: bigint): Promise<Product | null>;
    getProductRating(productId: bigint): Promise<{
        count: bigint;
        average: number;
    }>;
    getProductReviewCount(productId: bigint): Promise<bigint>;
    getProducts(): Promise<Array<Product>>;
    getReviews(productId: bigint, page: bigint, pageSize: bigint): Promise<Array<Review>>;
    getUserDetails(user: Principal): Promise<UserProfile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWishlist(): Promise<Array<Product>>;
    hasUserRatedProduct(productId: bigint): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    isInWishlist(productId: bigint): Promise<boolean>;
    rateProduct(productId: bigint, rating: bigint): Promise<void>;
    removeFromCart(productId: bigint): Promise<void>;
    removeFromWishlist(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCartQuantity(productId: bigint, quantity: bigint): Promise<void>;
    updateOrderStatus(orderId: bigint, status: OrderStatus): Promise<void>;
    updateProduct(update: ProductUpdate): Promise<void>;
}
