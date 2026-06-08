export interface PizzaItem {
  id: string;
  name: string;
  price: number;
  description: string;
  image?: string;
  category: 'all' | 'veg' | 'combo';
  spicy?: boolean;
  bestValue?: boolean;
  icon?: string; // If no image is available, we display this lucide icon
}

export interface CartItem {
  pizza: PizzaItem;
  quantity: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string; // ISO string
}
