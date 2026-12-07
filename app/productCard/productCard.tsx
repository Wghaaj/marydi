"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image1: string;
  image2: string | null;
  image3: string | null;
  image4: string | null;
  waxtype: string | null;
  width: string | null;
  height: string | null;
  weightgrams: number | null;
  isactive: boolean;
};

export default function ProductCard({ product }: { product: Product }) {
  const [image, setImage] = useState(product.image1);

  return (
    <article className="w-full">
      <Link href={`/products/${product.id}`}>
        <div className="max-w-[20rem] rounded-[18px] overflow-hidden">
          <img src={image} alt={product.name} onMouseEnter={() => product.image2 && setImage(product.image2)} onMouseLeave={() => setImage(product.image1)} 
          className="w-full h-full object-cover transition duration-300 hover:scale-[1.02]"/>
        </div>
      </Link>

      <div className="mt-4!">
        <div className="flex items-start justify-between gap-3!">
          <h2 className="font-serif text-lg leading-tight max-w-[70%]">{product.name}</h2>
          <p className="font-serif text-base whitespace-nowrap">£{product.price.toFixed(2)}</p>
        </div>

        <p className="text-xs sm:text-sm text-black/55 mt-2! px-3!">
          {product.description.length > 100 ? `${product.description.slice(0, 100)}...` : product.description}
        </p>

        <Link href={`/products/${product.id}`} className="inline-block mt-3! text-xs px-3! font-semibold hover:text-strange-pink">
          View details →
        </Link>
      </div>
    </article>
  );
}