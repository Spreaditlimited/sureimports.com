'use client';
import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
import { Check, ShoppingCart } from 'lucide-react';
import ProductImage from './ProductImage';
import { useShopCart } from '@/app/context/ShopCartContext';
import styles from './ProductCard.module.css';
import { productConditionLabel } from '@/lib/shop/discovery';
interface ProductCardProps {
  id: string;
  name: string;
  brand: string;
  priceNGN: number;
  image: string;
  category: string;
  condition?: string | null;
  basePath?: string;
  openCartOnAdd?: boolean;
  minimumQuantity?: number | null;
  compact?: boolean;
}
export default function ProductCard({
  id,
  name,
  brand,
  priceNGN,
  image,
  category,
  condition,
  basePath = '/shop',
  openCartOnAdd = true,
  minimumQuantity,
  compact = false,
}: ProductCardProps) {
  const { addToCart, isInCart } = useShopCart();
  const inCart = isInCart(id);
  const conditionLabel = condition
    ? productConditionLabel({ productName: name, productCondition: condition })
    : '';
  const title = name.replace(/ — (Refurbished|Pre-owned|Brand new)$/i, '');
  return (
    <article className={`${styles.card} ${compact ? styles.compact : ''}`}>
      <Link
        href={`${basePath}/${id}`}
        className={styles.visual}
        aria-label={`View ${name}`}
      >
        <ProductImage
          src={image}
          alt={name}
          phone={['phone', 'phones'].includes(category.toLowerCase())}
        />
        {conditionLabel && (
          <span className={styles.badge}>
            {
              <CommerceLiteral
                document="ui.components.shop.ProductCard"
                value={conditionLabel}
              />
            }
          </span>
        )}
      </Link>
      <div className={styles.body}>
        <p className={styles.brand}>
          {
            <CommerceLiteral
              document="ui.components.shop.ProductCard"
              value={brand}
            />
          }
        </p>
        <Link href={`${basePath}/${id}`} className={styles.title}>
          <h3>
            {
              <CommerceLiteral
                document="ui.components.shop.ProductCard"
                value={title}
              />
            }
          </h3>
        </Link>
        <div className={styles.purchase}>
          <p className={styles.price}>
            <CommerceCopy
              document="ui.components.shop.ProductCard"
              field="text_7e5e1410"
              fallback="₦{s0}"
              slots={{
                s0: priceNGN.toLocaleString('en-NG'),
              }}
            />
          </p>
          <p className={styles.delivery}>
            <CommerceCopy
              document="ui.components.shop.ProductCard"
              field="text_86043cca"
              fallback="Nigeria doorstep delivery included · 10–15 business days"
            />
          </p>
          {minimumQuantity && minimumQuantity > 1 ? (
            <p className={styles.delivery}>
              <CommerceCopy
                document="ui.components.shop.ProductCard"
                field="text_fc3db9ff"
                fallback="Minimum quantity: {s0}"
                slots={{
                  s0: minimumQuantity,
                }}
              />
            </p>
          ) : null}
          <button
            type="button"
            className={styles.action}
            disabled={inCart}
            aria-label={
              inCart ? `${name} is in your cart` : `Add ${name} to cart`
            }
            onClick={() => {
              if (inCart) return;
              addToCart(
                {
                  pidProduct: id,
                  productName: name,
                  productPrice: priceNGN,
                  productImage: image || '/images/default.png',
                  productBrand: brand,
                  productCategory: category,
                },
                Math.max(1, Math.ceil(minimumQuantity || 1)),
              );
              if (openCartOnAdd)
                window.dispatchEvent(new Event('open-shop-cart'));
            }}
          >
            {inCart ? <Check size={17} /> : <ShoppingCart size={17} />}
            {inCart ? 'Added to cart' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
