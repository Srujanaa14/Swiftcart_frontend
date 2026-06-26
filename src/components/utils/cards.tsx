import React, { useState } from "react";
import Link from "next/link";

interface ProductCardProps {
  id: number;
  image: string;
  title: string;
  description: string;
  rating: number | string;
  reviews: number;
  price: number;
  badgeText?: string;
  isWishlisted: boolean;
  onAddToCart: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onToggleWishlist: () => void;
}

const ProductCard = ({
  id,
  image,
  title,
  description,
  rating,
  reviews,
  price,
  badgeText,
  isWishlisted,
  onAddToCart,
  onToggleWishlist
}: ProductCardProps) => {
  // 1. Add state to track the image source so we can change it if it breaks
  const [imgSrc, setImgSrc] = useState(image);

  return (
    <div className="flex flex-col bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden w-full max-w-[340px] transition-shadow hover:shadow-lg">
      
      {/* Image Section — clicking navigates to product detail */}
      <Link href={`/products/${id}`} className="relative w-full h-64 overflow-hidden group cursor-pointer block">
        
        {/* Top-Left Category Badge */}
        {badgeText && (
          <div className="absolute top-3 left-3 z-10">
            <span className="bg-[#0b0f19] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
              {badgeText}
            </span>
          </div>
        )}

        {/* Top-Right Wishlist Button */}
        <button 
          type="button"
          onClick={(e) => {
            e.preventDefault(); 
            e.stopPropagation();
            onToggleWishlist();
          }}
          className="absolute top-3 right-3 z-10 bg-white/90 p-2 rounded-lg hover:bg-white transition-colors shadow-sm"
        >
          <svg 
            width="20" 
            height="20" 
            viewBox="0 0 24 24" 
            fill={isWishlisted ? "#ef4444" : "none"} 
            stroke={isWishlisted ? "#ef4444" : "currentColor"} 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className="transition-colors duration-200"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>

        {/* 2. Update the Image tag with the state and an onError handler */}
        <img
          src={imgSrc}
          alt={title}
          onError={() => {
            // Automatically swap to placehold.co if LoremFlickr fails
            setImgSrc(`https://placehold.co/500x500/png?text=${encodeURIComponent(title)}`);
          }}
          className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
        />
      </Link>

      {/* Content Section */}
      <div className="flex flex-col flex-grow p-5">
        <Link href={`/products/${id}`}>
          <h3 className="text-lg font-bold text-gray-900 mb-1 hover:underline cursor-pointer">
            {title}
          </h3>
        </Link>
        
        <p className="text-sm text-gray-500 mb-4 flex-grow line-clamp-2">
          {description}
        </p>

        {/* Ratings and Price */}
        <div className="flex flex-col mb-5">
          <div className="flex items-center gap-1 mb-2">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="#FFC107">
              <path d="M10 1l2.6 6.1 6.8.6-5.1 4.5 1.5 6.7-5.8-3.4-5.8 3.4 1.5-6.7-5.1-4.5 6.8-.6L10 1z" />
            </svg>
            <span className="text-sm font-bold text-gray-900">{rating}</span>
            <span className="text-sm text-gray-400">({reviews})</span>
          </div>
          
          <span className="text-2xl font-bold text-gray-900 test-class">
            ${price.toFixed(2)}
          </span>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={onAddToCart}
          className="w-full bg-[#0b0f19] text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;