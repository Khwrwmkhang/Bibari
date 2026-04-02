import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: string;
  createdAt: string;
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product) => {
        const items = get().items;
        const existingItem = items.find((item) => item.id === product.id);
        if (existingItem) {
          set({
            items: items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          });
        } else {
          set({ items: [...items, { ...product, quantity: 1 }] });
        }
      },
      removeItem: (productId) => {
        set({ items: get().items.filter((item) => item.id !== productId) });
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.id === productId ? { ...item, quantity } : item
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      total: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
    }),
    {
      name: "bibari-cart",
    }
  )
);

export interface User {
  uid: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
}

interface UserState {
  user: User | null;
  isAdmin: boolean;
  setUser: (user: User | null, isAdmin?: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      isAdmin: false,
      setUser: (user, isAdmin = false) => set({ user, isAdmin }),
    }),
    { name: "bibari-user" }
  )
);

const INITIAL_PRODUCTS: Product[] = [
  { id: "1", name: "Strawberry Gingham Scrunchie", description: "Cute pink gingham scrunchie with strawberry patterns.", price: 999, image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&q=80&w=800", category: "scrunchies", stock: 15 },
  { id: "2", name: "Cat Pattern Silk Scrunchie", description: "Soft silk scrunchie with adorable cat patterns.", price: 1199, image: "https://images.unsplash.com/photo-1605810731671-125026620f4c?auto=format&fit=crop&q=80&w=800", category: "scrunchies", stock: 8 },
  { id: "3", name: "Purple Lace Trim Scrunchie", description: "Purple gingham scrunchie with delicate lace trim.", price: 1299, image: "https://images.unsplash.com/photo-1615397323754-071a17277e92?auto=format&fit=crop&q=80&w=800", category: "scrunchies", stock: 12 },
  { id: "4", name: "Sheer Floral Drop Scrunchie", description: "Elegant sheer scrunchie with floral drop details.", price: 1499, image: "https://images.unsplash.com/photo-1584985444365-d60216b2518e?auto=format&fit=crop&q=80&w=800", category: "scrunchies", stock: 20 },
  { id: "5", name: "Red Lace Trim Scrunchie", description: "Red gingham scrunchie with delicate lace trim.", price: 1299, image: "https://images.unsplash.com/photo-1622396112658-95842880293b?auto=format&fit=crop&q=80&w=800", category: "scrunchies", stock: 10 },
];

interface ProductState {
  products: Product[];
  setProducts: (products: Product[]) => void;
  addProduct: (product: Omit<Product, "id">) => void;
  deleteProduct: (id: string) => void;
}

export const useProductStore = create<ProductState>()(
  persist(
    (set) => ({
      products: INITIAL_PRODUCTS,
      setProducts: (products) => set({ products }),
      addProduct: (product) => set((state) => ({ products: [...state.products, { ...product, id: Date.now().toString() }] })),
      deleteProduct: (id) => set((state) => ({ products: state.products.filter(p => p.id !== id) })),
    }),
    { name: "bibari-products" }
  )
);

interface OrderState {
  orders: Order[];
  addOrder: (order: Omit<Order, "id">) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => set((state) => ({ orders: [{ ...order, id: `ORD-${Date.now()}` }, ...state.orders] })),
    }),
    { name: "bibari-orders" }
  )
);

interface SettingsState {
  heroImage: string;
  setHeroImage: (image: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      heroImage: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=1000",
      setHeroImage: (image) => set({ heroImage: image }),
    }),
    { name: "bibari-settings" }
  )
);
