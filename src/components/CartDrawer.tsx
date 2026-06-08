import { motion, AnimatePresence } from 'motion/react';
import { CartItem } from '../types.ts';
import { ShoppingBag, X, Plus, Minus, Send, CheckCircle2 } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { STORE_INFO } from '../data.ts';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (pizzaId: string, delta: number) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onClearCart
}: CartDrawerProps) {
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState<'delivery'|'dinein'|'takeaway'>('delivery');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = cartItems.reduce((acc, item) => acc + (item.pizza.price * item.quantity), 0);
  const deliveryCharges = deliveryType === 'delivery' ? (subtotal > 499 ? 0 : 40) : 0;
  const grandTotal = subtotal + deliveryCharges;

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    // Build WhatsApp Message Payload
    let messageText = `*🍕 Pizza Choice Hisar - New Order!* \n\n`;
    messageText += `*Customer Details:* \n`;
    messageText += `• *Name:* ${userName || 'Valued Guest'} \n`;
    if (userPhone) messageText += `• *Phone:* ${userPhone} \n`;
    messageText += `• *Service Type:* ${deliveryType.toUpperCase()} \n`;
    if (deliveryType === 'delivery' && userAddress) {
      messageText += `• *Address:* ${userAddress} \n`;
    }
    
    messageText += `\n*Order Summary:* \n`;
    cartItems.forEach((item, index) => {
      messageText += `${index + 1}. *${item.pizza.name}* (x${item.quantity}) - ₹${item.pizza.price * item.quantity} \n`;
    });

    messageText += `\n• *Subtotal:* ₹${subtotal} \n`;
    if (deliveryType === 'delivery') {
      messageText += `• *Delivery Charges:* ₹${deliveryCharges} \n`;
    }
    messageText += `• *Total Amount:* *₹${grandTotal}* \n\n`;
    messageText += `_Thank you for choosing Pizza Choice Hisar. स्वाद का असली ठिकाना!_`;

    const encodedText = encodeURIComponent(messageText);
    const whatsappUrl = `https://wa.me/919876543210?text=${encodedText}`;

    // Redirect to WhatsApp
    window.open(whatsappUrl, '_blank');
    setOrderPlaced(true);
    setTimeout(() => {
      onClearCart();
      setOrderPlaced(false);
      onClose();
    }, 4500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 cursor-pointer"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 h-full w-full sm:max-w-md bg-neutral-950 border-l border-neutral-800 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-serif font-bold text-white">Your Cart</h2>
                <span className="bg-primary/20 text-primary text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1 px-2 rounded-full hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {orderPlaced ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <CheckCircle2 className="w-16 h-16 text-green-400 animate-bounce" />
                  <h3 className="text-xl font-bold font-serif text-white">Redirecting to WhatsApp...</h3>
                  <p className="text-sm text-neutral-400 max-w-xs">
                    We've pre-filled your exact order items. Send the message on WhatsApp to confirm delivery!
                  </p>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <ShoppingBag className="w-12 h-12 text-neutral-600" />
                  <h3 className="text-lg font-semibold text-neutral-400">Your cart is empty</h3>
                  <p className="text-xs text-neutral-500 max-w-xs">
                    Go browse the bestsellers section of Pizza Choice Hisar to add tasty wood-fired pizzas!
                  </p>
                  <button 
                    onClick={onClose}
                    className="mt-2 bg-primary/10 hover:bg-primary/20 text-primary px-5 py-2 rounded-full text-xs font-semibold transitions"
                  >
                    Start Adding
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-4 divide-y divide-neutral-900">
                    {cartItems.map((item) => (
                      <div key={item.pizza.id} className="pt-4 first:pt-0 flex gap-4">
                        <img 
                          src={item.pizza.image || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100'} 
                          alt={item.pizza.name}
                          className="w-14 h-14 rounded-lg object-cover bg-neutral-900 border border-neutral-800 shrink-0"
                        />
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold text-white">{item.pizza.name}</h4>
                          <p className="text-xs text-secondary font-serif font-bold mt-0.5">₹{item.pizza.price}</p>
                          
                          {/* Controls */}
                          <div className="flex items-center gap-3 mt-2.5">
                            <button
                              onClick={() => onUpdateQuantity(item.pizza.id, -1)}
                              className="p-1 px-1.5 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm font-semibold text-white px-2">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.pizza.id, 1)}
                              className="p-1 px-1.5 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-white">₹{item.pizza.price * item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery & Checkout Form */}
                  <form onSubmit={handleCheckout} className="border-t border-neutral-800 pt-6 space-y-4">
                    <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">Checkout Information</h3>
                    
                    {/* Delivery type selectors */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryType('delivery')}
                        className={`py-2 px-1 text-xs font-semibold rounded-md border text-center transition-all ${
                          deliveryType === 'delivery' 
                            ? 'bg-primary/25 border-primary text-primary' 
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType('dinein')}
                        className={`py-2 px-1 text-xs font-semibold rounded-md border text-center transition-all ${
                          deliveryType === 'dinein' 
                            ? 'bg-primary/25 border-primary text-primary' 
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        Dine-In
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType('takeaway')}
                        className={`py-2 px-1 text-xs font-semibold rounded-md border text-center transition-all ${
                          deliveryType === 'takeaway' 
                            ? 'bg-primary/25 border-primary text-primary' 
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        Takeaway
                      </button>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-neutral-400 mb-1 font-medium">Your Name *</label>
                        <input
                          type="text"
                          required
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-neutral-400 mb-1 font-medium">Phone Number</label>
                        <input
                          type="tel"
                          value={userPhone}
                          onChange={(e) => setUserPhone(e.target.value)}
                          placeholder="e.g. +91 98765-XXXXX"
                          className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors"
                        />
                      </div>

                      {deliveryType === 'delivery' && (
                        <div>
                          <label className="block text-xs text-neutral-400 mb-1 font-medium">Delivery Address in Hisar *</label>
                          <textarea
                            required
                            value={userAddress}
                            onChange={(e) => setUserAddress(e.target.value)}
                            placeholder="Please provide your floor, sector, or colony details in Hisar..."
                            rows={3}
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors resize-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Pricing Summary */}
                    <div className="bg-neutral-950 p-4 border border-neutral-900 rounded-xl space-y-2">
                      <div className="flex justify-between text-sm text-neutral-400">
                        <span>Items Subtotal</span>
                        <span>₹{subtotal}</span>
                      </div>
                      {deliveryType === 'delivery' && (
                        <div className="flex justify-between text-sm text-neutral-400">
                          <span>Delivery Charges</span>
                          <span>{deliveryCharges === 0 ? <span className="text-accent-green">FREE</span> : `₹${deliveryCharges}`}</span>
                        </div>
                      )}
                      {deliveryType === 'delivery' && subtotal < 500 && (
                        <p className="text-[10px] text-amber-300">💡 Hint: Shop for ₹500+ to get free Delivery in Hisar!</p>
                      )}
                      <div className="border-t border-neutral-900 mt-2 pt-2 flex justify-between font-bold text-white">
                        <span>Grand Total</span>
                        <span className="text-secondary font-serif text-lg">₹{grandTotal}</span>
                      </div>
                    </div>

                    {/* Submit Order Link Button */}
                    <button
                      type="submit"
                      className="w-full bg-green-500 hover:bg-green-600 text-neutral-950 py-4.5 rounded-full font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                    >
                      <Send className="w-4 h-4 text-neutral-950 inline" />
                      <span>Place Order via WhatsApp</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
