import { PizzaItem } from '../types.ts';
import { Flame, ShieldAlert, Sparkles, ShoppingBag, Plus } from 'lucide-react';

interface PizzaCardProps {
  pizza: PizzaItem;
  onAddToCart: (pizza: PizzaItem) => void;
  isInCart: boolean;
  key?: string | number;
}

export default function PizzaCard({ pizza, onAddToCart, isInCart }: PizzaCardProps) {
  const { name, price, description, image, spicy, bestValue } = pizza;

  return (
    <div className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col group relative transition-all duration-300">
      
      {/* Pizza Image Area */}
      <div className="h-60 overflow-hidden relative bg-neutral-900 flex items-center justify-center">
        {image ? (
          <img 
            src={image} 
            alt={name} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-950 flex flex-col items-center justify-center p-6 text-center">
            <span className="text-primary opacity-30 text-8xl font-serif font-semibold">🍕</span>
            <p className="text-xs text-neutral-500 mt-2">Pizza Choice Hisar</p>
          </div>
        )}

        {/* Highlight Badges */}
        {spicy && (
          <span className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-lg shadow-red-700/45">
            <Flame className="w-3.5 h-3.5" /> Spicy
          </span>
        )}

        {bestValue && (
          <span className="absolute top-4 right-4 bg-amber-500 text-neutral-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg shadow-amber-500/35">
            <Sparkles className="w-3.5 h-3.5" /> Best Value
          </span>
        )}
      </div>

      {/* Content Area */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2 mb-2">
            <h3 className="font-serif font-semibold text-lg text-white group-hover:text-primary transition-colors line-clamp-1">
              {name}
            </h3>
            <span className="text-secondary font-bold text-lg font-serif shrink-0">
              ₹{price}
            </span>
          </div>
          <p className="text-sm text-neutral-400 line-clamp-2 leading-relaxed mb-6">
            {description}
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={() => onAddToCart(pizza)}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-full font-semibold text-sm transition-all duration-300 ${
            isInCart 
              ? 'bg-amber-100 text-neutral-900 shadow-md scale-[1.02] border-none' 
              : 'border border-primary/40 text-primary hover:bg-primary hover:text-primary-dark hover:border-transparent active:scale-[0.98]'
          }`}
        >
          {isInCart ? (
            <>
              <CheckIcon className="w-4 h-4 text-green-700" />
              <span>Added to Order</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// Simple internal check element to prevent complex import loops
function CheckIcon(props: { className?: string }) {
  return (
    <svg 
      fill="none" 
      viewBox="0 0 24 24" 
      strokeWidth={3} 
      stroke="currentColor" 
      className={props.className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}
