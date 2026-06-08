import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  MapPin, 
  Clock, 
  Phone, 
  ArrowRight, 
  Map, 
  Compass, 
  Star, 
  CheckCircle2, 
  MessageSquare,
  Utensils,
  Car,
  Bike
} from 'lucide-react';
import { PIZZA_MENU, STORE_INFO } from './data.ts';
import { PizzaItem, CartItem } from './types.ts';
import PizzaCard from './components/PizzaCard.tsx';
import CartDrawer from './components/CartDrawer.tsx';
import ChefAI from './components/ChefAI.tsx';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<'all' | 'veg' | 'combo'>('all');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [scrolled, setScrolled] = useState(false);

  // Scroll handler for subtle header glass background activation
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Check if store is currently active (11:00 AM - 11:00 PM)
  const currentHours = new Date().getHours();
  const isOpenNow = currentHours >= 11 && currentHours < 23;

  // Cart Management
  const handleAddToCart = (pizza: PizzaItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.pizza.id === pizza.id);
      if (existing) {
        return prev.map((item) => 
          item.pizza.id === pizza.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { pizza, quantity: 1 }];
    });
    // Give direct access feedback by opening the cart on the first addition
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (pizzaId: string, delta: number) => {
    setCart((prev) => {
      return prev.map((item) => {
        if (item.pizza.id === pizzaId) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: Math.max(1, newQty) };
        }
        return item;
      }).filter((item) => {
        // If they click minus on quantity 1, remove it
        if (item.pizza.id === pizzaId && item.quantity <= 0) return false;
        return true;
      });
    });
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Filter dynamic menu items
  const filteredMenu = PIZZA_MENU.filter((pizza) => {
    if (activeCategory === 'all') return true;
    return pizza.category === activeCategory;
  });

  return (
    <div className="bg-[#0D0D0D] text-[#e5e2e1] min-h-screen relative overflow-x-hidden selection:bg-primary selection:text-neutral-900">
      
      {/* 🚀 FIXED HEADER NAVIGATION RENDER */}
      <header className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
        scrolled ? 'bg-[#0D0D0D]/90 backdrop-blur-xl border-b border-white/5 py-4 shadow-xl' : 'bg-transparent py-5'
      }`}>
        <nav className="max-w-7xl mx-auto px-6 sm:px-12 flex justify-between items-center">
          <a href="#hero" className="font-serif text-xl sm:text-2xl font-bold text-primary tracking-tight hover:scale-102 transition-transform">
            Pizza Choice Hisar
          </a>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#menu" className="text-sm font-medium text-white/90 hover:text-primary active:text-primary transition-all relative group py-1">
              Menu
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
            </a>
            <a href="#about" className="text-sm font-medium text-white/60 hover:text-primary transition-all relative group py-1">
              About
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
            </a>
            <a href="#reviews" className="text-sm font-medium text-white/60 hover:text-primary transition-all relative group py-1">
              Reviews
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
            </a>
            <a href="#contact" className="text-sm font-medium text-white/60 hover:text-primary transition-all relative group py-1">
              Contact
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
            </a>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold text-secondary bg-secondary/10 px-3 py-1 rounded-full border border-secondary/20">
              <span className={`w-2 h-2 rounded-full ${isOpenNow ? 'bg-accent-green animate-pulse' : 'bg-red-400'}`}></span>
              {isOpenNow ? 'Open Now' : 'Check timings'}
            </span>

            {/* Shopping Cart Trigger */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="bg-primary hover:bg-white text-neutral-900 px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer relative"
            >
              <ShoppingBag className="w-4 h-4 text-neutral-900" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-secondary text-neutral-900 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-primary">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* 🍕 HERO SECTION (OVERLAID WITH CINEMATIC BAKING VIDEO) */}
      <section id="hero" className="relative min-h-screen flex flex-col justify-center items-center text-center px-6 pt-24 overflow-hidden">
        {/* Cinematic Backdrop Video & Fallback Poster */}
        <div className="absolute inset-0 z-0 select-none pointer-events-none overflow-hidden">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            className="w-full h-full object-cover opacity-45 scale-[1.03] transition-opacity duration-1000"
            poster="https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=2070&auto=format&fit=crop"
          >
            {/* Direct High Quality Pizza Baking Loop 1 */}
            <source 
              src="https://assets.mixkit.co/videos/preview/mixkit-chef-preparing-a-pizza-with-fresh-ingredients-48903-large.mp4" 
              type="video/mp4" 
            />
            {/* Direct High Quality Kitchen Loop 2 Fallback */}
            <source 
              src="https://assets.mixkit.co/videos/preview/mixkit-cooking-in-a-professional-kitchen-4768-large.mp4" 
              type="video/mp4" 
            />
            Your browser does not support HTML5 videos.
          </video>
          {/* Multi-layered dark gradient shroud for maximum contrast and readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/60 via-[#0D0D0D]/40 to-[#0D0D0D] z-10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(13,13,13,0.2)_0%,rgba(13,13,13,0.95)_80%)] z-10" />
        </div>

        {/* Content Overlay */}
        <div className="relative z-20 max-w-4xl mx-auto flex flex-col items-center justify-center mt-6 animate-fade-in-up">
          {/* Social Proof Badge */}
          <div className="glass-card px-5 py-2 rounded-full mb-8 flex items-center gap-3 shadow-xl shadow-black/40">
            <span className="text-secondary font-bold text-xs sm:text-sm flex items-center gap-1">
              ★ 4.9
            </span>
            <div className="w-px h-4 bg-white/10" />
            <span className="text-neutral-400 text-xs sm:text-sm font-medium tracking-wide">
              805+ Happy Customers in Hisar
            </span>
          </div>

          <h1 className="font-serif font-bold text-4xl sm:text-6xl md:text-7xl leading-[1.12] text-white tracking-tight max-w-4xl mb-8">
            Hisar's <span className="text-primary italic font-serif">Most Loved</span> Pizza, <br/>
            <span className="text-secondary italic font-serif font-light">Now at Your Doorstep.</span>
          </h1>

          {/* Value Tags */}
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-12">
            <div className="glass-card px-5 py-3 rounded-full flex items-center gap-2 border-white/5 shadow">
              <Utensils className="w-4 h-4 text-primary" />
              <span className="text-xs sm:text-sm font-semibold tracking-wide text-neutral-300">Dine-in</span>
            </div>
            <div className="glass-card px-5 py-3 rounded-full flex items-center gap-2 border-white/5 shadow">
              <Car className="w-4 h-4 text-primary" />
              <span className="text-xs sm:text-sm font-semibold tracking-wide text-neutral-300">Drive-Through</span>
            </div>
            <div className="glass-card px-5 py-3 rounded-full flex items-center gap-2 border-white/5 shadow">
              <Bike className="w-4 h-4 text-primary" />
              <span className="text-xs sm:text-sm font-semibold tracking-wide text-neutral-300">30-Min Delivery</span>
            </div>
          </div>

          <a 
            href="#menu"
            className="bg-primary hover:bg-white text-neutral-900 px-10 py-4.5 rounded-full font-serif font-bold text-base sm:text-lg shadow-lg shadow-primary/20 hover:scale-105 transition-all flex items-center gap-3 group cursor-pointer"
          >
            <span>Explore Custom Menu</span>
            <ArrowRight className="w-5 h-5 text-neutral-900 group-hover:translate-x-1.5 transition-transform" />
          </a>
        </div>
      </section>

      {/* 🍕 OUR BESTSELLERS SECTION (GRID DEPLOYMENT) */}
      <section id="menu" className="max-w-7xl mx-auto px-6 sm:px-12 py-24 scroll-mt-24">
        {/* Header Alignment */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
          <div>
            <p className="text-primary font-serif italic text-sm tracking-wider uppercase mb-2">The Gourmet Collection</p>
            <h2 className="font-serif font-bold text-3xl sm:text-5xl text-white">Our Bestsellers</h2>
          </div>
          
          {/* Category Tabs */}
          <div className="flex bg-neutral-950 p-1.5 rounded-full border border-white/5 gap-1 w-full md:w-auto overflow-x-auto scrollbar-hide">
            <button 
              onClick={() => setActiveCategory('all')}
              className={`px-6 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === 'all' 
                  ? 'bg-primary text-neutral-950 font-bold shadow-md' 
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              All Pizzas
            </button>
            <button 
              onClick={() => setActiveCategory('veg')}
              className={`px-6 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === 'veg' 
                  ? 'bg-primary text-neutral-950 font-bold shadow-md' 
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Vegetarian
            </button>
            <button 
              onClick={() => setActiveCategory('combo')}
              className={`px-6 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === 'combo' 
                  ? 'bg-primary text-neutral-950 font-bold shadow-md' 
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Combos
            </button>
          </div>
        </div>

        {/* Bestsellers Grid Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMenu.map((pizza) => (
            <PizzaCard 
              key={pizza.id}
              pizza={pizza}
              onAddToCart={handleAddToCart}
              isInCart={cart.some((item) => item.pizza.id === pizza.id)}
            />
          ))}
        </div>
      </section>

      {/* 🧀 WHY CHOOSE US VALUE BLOCK */}
      <section id="why" className="bg-[#090909] py-24 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="font-serif font-bold text-3xl sm:text-5xl text-white mb-8 leading-[1.12]">
              Why Hisar Chooses Us <br/>
              <span className="text-primary font-serif italic">Every Single Time.</span>
            </h2>
            
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-serif font-semibold text-xl text-white mb-2">Authentic Ingredients Only</h4>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    We source our mozzarella pearls and premium ground stone flour directly to ensure that 'Hisar ka Swaad' meets classic high-end global standards.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-serif font-semibold text-xl text-white mb-2">Wood-Fired Thermal Perfection</h4>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    Not just a generic electric deck oven; our pizzas carry the authentic charred soul, bubble-crust loft, and aroma of traditional brick dome baking techniques.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Bento Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="glass-card p-10 rounded-2xl text-center shadow">
              <div className="text-secondary font-serif font-bold text-4xl sm:text-5xl mb-2">805+</div>
              <div className="text-xs uppercase tracking-widest text-neutral-400 font-semibold font-sans">Happy Customers</div>
            </div>
            
            <div className="glass-card p-10 rounded-2xl text-center shadow">
              <div className="text-secondary font-serif font-bold text-4xl sm:text-5xl mb-2">4.9 ★</div>
              <div className="text-xs uppercase tracking-widest text-neutral-400 font-semibold font-sans">Verified Rating</div>
            </div>

            <div className="glass-card p-10 rounded-2xl text-center border-primary/15 bg-primary/5 shadow col-span-1 sm:col-span-2">
              <div className="text-primary font-serif font-bold text-4xl sm:text-5xl mb-2">15-30 Min</div>
              <div className="text-xs uppercase tracking-widest text-white/75 font-bold font-sans">Guaranteed Delivery in Hisar</div>
            </div>
          </div>
        </div>
      </section>

      {/* ⭐ CUSTOMER REVIEWS GRID */}
      <section id="reviews" className="py-24 max-w-7xl mx-auto px-6 sm:px-12 scroll-mt-24">
        <div className="text-center mb-16">
          <p className="text-primary italic font-serif text-sm uppercase tracking-wider mb-2">TESTIMONIALS</p>
          <h2 className="font-serif font-bold text-3xl sm:text-5xl mb-4 text-white">What Hisar is Saying</h2>
          <div className="flex justify-center gap-1.5 text-secondary">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-secondary text-secondary" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Review 1 */}
          <div className="glass-card p-8 rounded-2xl relative flex flex-col justify-between hover:border-white/10 transition-all duration-300">
            <p className="text-base sm:text-lg italic text-neutral-200 font-serif leading-relaxed mb-8">
              "Best paneer tikka pizza in town. The crust was thin and crispy just the way I like it. A absolute must check out spot in Hisar for pizza lovers!"
            </p>
            <div className="flex items-center gap-4 border-t border-white/5 pt-5">
              <div className="w-11 h-11 rounded-full bg-primary/20 border border-primary/20 flex items-center justify-center font-bold text-xs sm:text-sm text-primary">
                KH
              </div>
              <div>
                <div className="font-semibold text-sm text-white">Kalyani Harbola</div>
                <div className="text-[11px] text-neutral-500 font-medium">Google Local Guide</div>
              </div>
            </div>
          </div>

          {/* Review 2 */}
          <div className="glass-card p-8 rounded-2xl relative flex flex-col justify-between border-primary/20 hover:border-white/10 transition-all duration-300">
            <p className="text-base sm:text-lg italic text-neutral-200 font-serif leading-relaxed mb-8">
              "Ordered late night, and the delivery was super fast. Pizza choice Hisar never disappoints with wood-fired quality and tender paneer."
            </p>
            <div className="flex items-center gap-4 border-t border-white/5 pt-5">
              <div className="w-11 h-11 rounded-full bg-primary/20 border border-primary/20 flex items-center justify-center font-bold text-xs sm:text-sm text-primary">
                OK
              </div>
              <div>
                <div className="font-semibold text-sm text-white">Oppo Kumar</div>
                <div className="text-[11px] text-neutral-500 font-medium">Zomato Gold Member</div>
              </div>
            </div>
          </div>

          {/* Review 3 */}
          <div className="glass-card p-8 rounded-2xl relative flex flex-col justify-between hover:border-white/10 transition-all duration-300">
            <p className="text-base sm:text-lg italic text-neutral-200 font-serif leading-relaxed mb-8">
              "The gourmet ambiance at SCO 106 is amazing. Warm lighting, lovely staff, and super fresh food. The Family combo is really worth every rupee!"
            </p>
            <div className="flex items-center gap-4 border-t border-white/5 pt-5">
              <div className="w-11 h-11 rounded-full bg-primary/20 border border-primary/20 flex items-center justify-center font-bold text-xs sm:text-sm text-primary">
                AG
              </div>
              <div>
                <div className="font-semibold text-sm text-white">Anonymous Guest</div>
                <div className="text-[11px] text-neutral-500 font-medium">Verified Local Diner</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🏛️ OUR PASSION / ABOUT SECTION */}
      <section id="about" className="bg-[#090909] py-24 border-y border-white/5 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Outlet Photo & Overlay */}
          <div className="rounded-2xl overflow-hidden h-[450px] relative border border-white/10 group shadow-lg">
            <img 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXbLe66OCg7SR1Qlqad7tsN2R20tnqGVdZn3ngVoN1b82zabJe7w8mofYAyTIHEpz8RqcaauEofQHm034Vsw0w8G_bpmJlwcwouZoKAepz5662sPsNmx7AbmOVyazOMYno8w7I6_XAj0ymeQnUXIB0SmqoAQaGytjD1keGSm5MLPs0eNITyx9mtTzF_eCAFsl7Q6aptWj6_mBF3S7V-jGJxWCsv-QxzvYOyr5eh5B-1dg5yS3a0r3036tU-stmNalf0bFv2xvvQj6W"
              alt="Pizza Choice Hisar Interior"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90" />
            <div className="absolute bottom-8 left-8">
              <p className="font-serif font-bold text-xl sm:text-2xl text-white">Located at SCO 106, Delhi Road</p>
              <p className="text-xs text-primary mt-1 tracking-wide font-medium">Near Red Square Market, Hisar</p>
            </div>
          </div>

          {/* Description Content */}
          <div className="space-y-6">
            <p className="text-primary italic font-serif text-sm tracking-wider uppercase">OUR PASSION & TRADITION</p>
            <h2 className="font-serif font-bold text-3xl sm:text-5xl text-white">Our Story, Our Passion.</h2>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
              At Pizza Choice Hisar, we believe that gourmet pizza is more than just raw food—it's a shared warmth experience. Founded with a clear vision to bring genuine wood-fired deck pizzas to the heart of Hisar, Haryana, our kitchen acts as a sanctuary for absolute quality and true culinary craftsmanship.
            </p>

            <div className="space-y-3.5 pt-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                <span className="text-neutral-200 text-sm font-semibold">Hospitable, Proud & Professionally Trained Staff</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                <span className="text-neutral-200 text-sm font-semibold">Prime Location at Delhi Road, Hisar Junction 125001</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                <span className="text-neutral-200 text-sm font-semibold">Serving piping hot slices until 11:00 PM Daily</span>
              </div>
            </div>

            <div className="pt-6">
              <a 
                href="#contact" 
                className="inline-block bg-secondary hover:bg-white text-neutral-950 px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all"
              >
                Read Our Full Story & Directions
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* 🧭 CONTACT US & STYLIZED DIRECTIONS AREA */}
      <section id="contact" className="max-w-7xl mx-auto px-6 sm:px-12 py-24 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Block (Map Box UI) */}
          <div className="lg:col-span-2 rounded-2xl overflow-hidden min-h-[380px] glass-card flex flex-col justify-center items-center p-8 text-center relative">
            <div className="absolute inset-0 bg-[#0e0e0e]/40 z-0 pointer-events-none" />
            
            <div className="relative z-10 max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto shadow-md">
                <Map className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-serif font-bold text-2xl sm:text-3xl text-white">Visit Us at SCO 106</h3>
              <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
                Delhi Road, Near Red Square Market, Hisar, Haryana 125001. We provide comfortable customer parking space right in front!
              </p>
              
              <div className="pt-4">
                <a 
                  href={STORE_INFO.googleMapDirections}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary hover:bg-white text-neutral-900 px-8 py-3.5 rounded-full font-semibold text-xs sm:text-sm flex items-center gap-2 mx-auto justify-center w-full sm:w-auto hover:scale-102 transition-all shadow-md active:scale-98"
                >
                  <Compass className="w-4 h-4 inline text-neutral-900" />
                  <span>Get Live Directions</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Block (Contact Card Grid Details) */}
          <div className="glass-card p-8 sm:p-10 rounded-2xl flex flex-col justify-between border-white/5 shadow relative">
            <div className="space-y-8">
              <h3 className="font-serif font-bold text-2xl text-white">Contact Us Directly</h3>
              
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] sm:text-xs text-primary uppercase font-bold tracking-widest mb-1.5 font-sans">Corporate Phone</p>
                  <p className="text-lg font-bold text-white tracking-wide font-serif">{STORE_INFO.phone}</p>
                </div>
                
                <div>
                  <p className="text-[10px] sm:text-xs text-primary uppercase font-bold tracking-widest mb-1.5 font-sans">Business Hours</p>
                  <p className="text-sm font-semibold text-neutral-300">{STORE_INFO.timing}</p>
                </div>
              </div>
            </div>

            <div className="pt-10 border-t border-white/5 mt-8">
              <a 
                href={STORE_INFO.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25D366] text-white py-4.5 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-green-600 transition-all hover:scale-101 text-center text-xs sm:text-sm shadow-lg shadow-green-500/15"
              >
                <span className="font-semibold">Direct Order on WhatsApp</span>
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* 🏦 FOOTER */}
      <footer className="bg-[#090909] border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <div className="font-serif font-bold text-xl text-primary mb-2">Pizza Choice Hisar</div>
            <p className="text-neutral-500 text-xs sm:text-sm font-medium">
              © 2026 Pizza Choice Hisar. {STORE_INFO.slogan}
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8 text-xs font-semibold text-neutral-400">
            <span className="hover:text-primary transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-primary transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-primary transition-colors cursor-pointer">Refund Policy</span>
          </div>
        </div>
      </footer>

      {/* 🛒 RENDER CART DRAWER AND DIALOG PANEL */}
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
      />

      {/* 🤖 CHAT ASSISTANT COMPONENT INTEGRATION */}
      <ChefAI />

    </div>
  );
}
