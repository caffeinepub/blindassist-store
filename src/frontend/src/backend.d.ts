import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Cart = Array<CartItem>;
export interface CartItem {
    productId: bigint;
    quantity: bigint;
}
export interface OrderRecord {
    orderId: bigint;
    cartItems: Array<CartItem>;
    timestamp: bigint;
    buyer: Principal;
    totalPriceUSD: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Product {
    id: bigint;
    features: Array<string>;
    inStock: boolean;
    name: string;
    description: string;
    category: string;
    priceUSD: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(name: string, category: string, description: string, priceUSD: bigint, features: Array<string>, inStock: boolean): Promise<bigint>;
    addToCart(productId: bigint, quantity: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearCart(): Promise<void>;
    deleteProduct(productId: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Cart>;
    getMyOrders(): Promise<Array<OrderRecord>>;
    getProduct(id: bigint): Promise<Product>;
    getProducts(): Promise<Array<Product>>;
    getProductsByCategory(category: string): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(): Promise<bigint>;
    removeFromCart(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateProduct(productId: bigint, product: Product): Promise<void>;
}
