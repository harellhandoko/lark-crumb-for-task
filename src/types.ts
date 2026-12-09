export type MenuCategory = 'all' | 'viennoiserie' | 'sourdough' | 'coffee';

export type UserRole = 'user' | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<UserAccount, 'passwordHash'>;

export type OrderStatus = 'Confirmed' | 'Preparing' | 'Ready for Pickup' | 'Completed';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'all'>;
  categoryLabel: string;
  price: number;
  description: string;
  ingredients: string;
  allergens?: string;
  image?: string;
  featured?: boolean;
  tag?: string;
  available?: boolean;
  options?: {
    label: string;
    choices: { name: string; priceDelta?: number }[];
  };
}

export interface CartItem {
  key: string;
  item: MenuItem;
  selectedOption?: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderReceipt {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  pickupWindow: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  status?: OrderStatus;
  userEmail?: string;
}

export interface ReservationInquiry {
  id: string;
  name: string;
  email: string;
  date: string;
  notes: string;
  status: 'New' | 'Confirmed' | 'Declined';
  createdAt: string;
}
