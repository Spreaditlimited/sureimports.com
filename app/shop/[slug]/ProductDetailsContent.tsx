'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProductImage from '@/components/shop/ProductImage';
import imageStyles from '@/components/shop/ProductImage.module.css';
import Link from 'next/link';
import ProductCard from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  ShoppingCart,
  ArrowLeft,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Sparkles,
  Wallet,
  ChevronRight,
  Info,
} from 'lucide-react';
import { useShopCart } from '@/app/context/ShopCartContext';
import {
  productConditionLabel,
  type ShopProduct,
  type ShopCardProduct,
} from '@/lib/shop/discovery';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import CartSidebar from '@/app/dashboard/shop/components/CartSidebar';
import {
  buyingGuidance,
  cleanProductCopy,
  productCopyLines,
} from '@/lib/shop/product-copy';
import WhatsAppButton from '@/components/WhatsAppButton';
import {
  iphone14ProMaxPath,
  iphone14ProMaxStorage,
  iphone14ProMaxVariantGuides,
  isIphone14ProMax,
} from '@/lib/shop/iphone-14-pro-max';
import {
  isPixel9Pro,
  pixel9ProPath,
  pixel9ProStorage,
  pixel9ProVariantGuides,
} from '@/lib/shop/pixel-9-pro';
import {
  galaxyS22UltraGuide,
  galaxyS22UltraPath,
  isGalaxyS22Ultra,
} from '@/lib/shop/galaxy-s22-ultra';
import {
  priorityTwoGuideForName,
  priorityTwoPath,
  priorityTwoStorage,
} from '@/lib/shop/priority-two-guides';
import {
  iphone13Path,
  iphone13Storage,
  iphone13VariantGuides,
  isIphone13,
} from '@/lib/shop/iphone-13';
import {
  iphone12ProGuideForName,
  iphone12ProPath,
  iphone12ProStorage,
} from '@/lib/shop/iphone-12-pro';

export default function ProductDetailsContent({
  product,
  relatedProducts,
}: {
  product: ShopProduct;
  relatedProducts: ShopCardProduct[];
}) {
  const router = useRouter();
  const { addToCart, isInCart, getCartItem } = useShopCart();
  const minimumQuantity = Math.max(1, Math.ceil(product.productMOQ || 1));
  const [quantity, setQuantity] = useState(minimumQuantity);
  const [showCartSidebar, setShowCartSidebar] = useState(false);
  useEffect(() => {
    const handleOpenShopCart = () => setShowCartSidebar(true);
    window.addEventListener('open-shop-cart', handleOpenShopCart);
    return () =>
      window.removeEventListener('open-shop-cart', handleOpenShopCart);
  }, []);

  const handleAddToCart = (openCart = true) => {
    if (
      product.productStatus === 'unavailable' ||
      !product.productPrice ||
      product.productPrice <= 0
    )
      return;
    const imageUrl =
      resolveMediaUrl(product.productImage) ||
      '/placeholder.svg?height=400&width=400';
    addToCart(
      {
        pidProduct: product.pidProduct,
        productName: product.productName || 'Product',
        productPrice: Number(product.productPrice || 0),
        productImage: imageUrl,
        productBrand: product.productBrand || '',
        productCategory: product.productCategory || '',
      },
      quantity,
    );
    if (openCart) {
      setShowCartSidebar(true);
    }
  };

  const handleBuyNow = () => {
    if (
      product.productStatus === 'unavailable' ||
      !product.productPrice ||
      product.productPrice <= 0
    )
      return;
    handleAddToCart(false);
    router.push('/shop/checkout');
  };

  const imageUrl =
    resolveMediaUrl(product.productImage) ||
    '/placeholder.svg?height=800&width=800';
  const inCart = isInCart(product.pidProduct);
  const cartItem = getCartItem(product.pidProduct);
  const overview = cleanProductCopy(product.productDescription);
  const unavailable = product.productStatus === 'unavailable';
  const features = productCopyLines(product.productFeature);
  const details = productCopyLines(product.productSpecification);
  const guidance = unavailable
    ? {
        heading: 'Let us help you find your next phone',
        points: [
          'This product is currently unavailable. Explore our available phones or contact our team for help finding another model.',
        ],
      }
    : buyingGuidance(product.productCategory);
  const is14ProMax = isIphone14ProMax(product.productName);
  const is13 = isIphone13(product.productName);
  const is9Pro = isPixel9Pro(product.productName);
  const isS22Ultra = isGalaxyS22Ultra(product.productName);
  const priorityGuide = priorityTwoGuideForName(product.productName);
  const iphone12Guide = iphone12ProGuideForName(product.productName);
  const modelStorage = iphone12Guide
    ? iphone12ProStorage(product.productName)
    : is13
      ? iphone13Storage(product.productName)
      : is14ProMax
        ? iphone14ProMaxStorage(product.productName)
        : is9Pro
          ? pixel9ProStorage(product.productName)
          : isS22Ultra
            ? 256
            : priorityTwoStorage(product.productName);
  const variantGuide = iphone12Guide
    ? iphone12Guide.variants[modelStorage]
    : is13
      ? iphone13VariantGuides[modelStorage]
      : is14ProMax
        ? iphone14ProMaxVariantGuides[modelStorage]
        : is9Pro
          ? pixel9ProVariantGuides[modelStorage]
          : isS22Ultra
            ? galaxyS22UltraGuide
            : priorityGuide?.variants[modelStorage];
  const modelGuidePath = iphone12Guide
    ? iphone12ProPath(iphone12Guide.slug)
    : is13
      ? iphone13Path
      : is14ProMax
        ? iphone14ProMaxPath
        : is9Pro
          ? pixel9ProPath
          : isS22Ultra
            ? galaxyS22UltraPath
            : priorityGuide
              ? priorityTwoPath(priorityGuide.slug)
              : '/shop/phone-prices';
  const modelName = iphone12Guide
    ? iphone12Guide.model
    : is13
      ? 'iPhone 13'
      : is14ProMax
        ? 'iPhone 14 Pro Max'
        : is9Pro
          ? 'Google Pixel 9 Pro'
          : isS22Ultra
            ? 'Samsung Galaxy S22 Ultra'
            : priorityGuide?.model || '';

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#fcfcfd] pt-20 dark:bg-slate-950 sm:pt-24">
        <main className="mx-auto max-w-[var(--si-content-max)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Link
            href="/shop"
            className="group mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 transition hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to Collection
          </Link>
          <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-16">
            <div className="w-full lg:sticky lg:top-24 lg:w-1/2">
              <div className="relative aspect-square w-full overflow-hidden rounded-[40px] border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
                <ProductImage
                  src={product.productImage ? imageUrl : ''}
                  alt={product.productName || 'Product'}
                  priority
                  detail
                />

                <div className="absolute left-6 top-6 flex flex-col gap-2">
                  {product.productCondition && (
                    <div className="flex w-fit items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-sm backdrop-blur-md dark:bg-slate-900/90 dark:text-white">
                      {['NEW', 'BRAND_NEW'].includes(
                        product.productCondition,
                      ) ? (
                        <Sparkles className="h-3 w-3 text-blue-600" />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-blue-600" />
                      )}
                      {productConditionLabel(product)}
                    </div>
                  )}
                  {product.productCategory && (
                    <div className={imageStyles.label}>
                      {product.productCategory}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex w-full flex-col lg:w-1/2">
              <div className="mb-8">
                <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl md:text-5xl">
                  {product.productName}
                </h1>
                {product.productBrand && (
                  <p className="mt-3 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-slate-400">
                    By{' '}
                    <span className="text-slate-900 dark:text-white">
                      {product.productBrand}
                    </span>
                  </p>
                )}
              </div>

              <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      {unavailable
                        ? 'Current availability'
                        : 'Price in Nigeria'}
                    </h2>
                    <div
                      className={
                        unavailable
                          ? 'text-2xl font-black text-amber-700 dark:text-amber-300'
                          : 'text-4xl font-black text-blue-600 dark:text-blue-400'
                      }
                    >
                      {unavailable
                        ? 'Unavailable now'
                        : product.productPrice && product.productPrice > 0
                          ? `₦${product.productPrice.toLocaleString('en-NG', { maximumFractionDigits: 2 })}`
                          : 'Request a price'}
                    </div>
                  </div>

                  {!unavailable && (
                    <div>
                      <p className="mb-2 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Quantity
                      </p>
                      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
                        <button
                          className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm transition hover:text-slate-900 disabled:opacity-50 dark:bg-slate-700 dark:text-slate-300 dark:hover:text-white"
                          onClick={() =>
                            setQuantity(Math.max(minimumQuantity, quantity - 1))
                          }
                          disabled={quantity <= minimumQuantity}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-12 text-center text-sm font-bold text-slate-900 dark:text-white">
                          {quantity}
                        </span>
                        <button
                          className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm transition hover:text-slate-900 dark:bg-slate-700 dark:text-slate-300 dark:hover:text-white"
                          onClick={() => setQuantity(quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {!unavailable &&
                  product.productMOQ &&
                  product.productMOQ > 1 && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                      <Info className="h-4 w-4" /> Minimum order quantity is{' '}
                      {product.productMOQ} units.
                    </div>
                  )}
              </div>

              <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                {unavailable ? (
                  'This model is unavailable now. There is no current price or delivery estimate. Ask our team about sourcing it or a suitable alternative.'
                ) : (
                  <>
                    Sourced from China after you order. Prices and delivery are
                    for Nigeria only.{' '}
                    {is13 || is14ProMax || is9Pro || isS22Ultra || priorityGuide
                      ? 'Available to order, subject to supplier confirmation. Procurement time depends on supplier availability and dispatch to our China office; shipping timelines begin after procurement.'
                      : product.productStatus === 'available'
                        ? 'Available to order, subject to supplier confirmation. Estimated delivery to your address in Nigeria: 10–15 business days after payment.'
                        : 'Confirm availability before ordering.'}{' '}
                    Nigeria doorstep delivery is included in the displayed
                    price.
                  </>
                )}{' '}
                <Link href="/shipping-policy" className="underline">
                  Shipping policy
                </Link>
                {' · '}
                <Link href="/warranty-policy" className="underline">
                  Warranty and returns
                </Link>
              </p>
              {product.productCategory?.toLowerCase() === 'phone' && (
                <p className="mb-5 rounded-xl bg-[#48439B]/[0.06] px-4 py-3 text-sm font-semibold text-[#38337c] dark:bg-[#48439B]/20 dark:text-indigo-200">
                  {unavailable
                    ? 'If we can source and confirm this phone, a screen protector and phone case are included as complimentary accessories.'
                    : 'A screen protector and phone case are included as complimentary accessories with this phone.'}
                </p>
              )}
              <div className="mb-8 space-y-4">
                {unavailable ? (
                  <div className="rounded-2xl border border-[#48439B]/20 bg-white p-5 dark:bg-slate-900">
                    <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                      Want this model or a close alternative?
                    </p>
                    <WhatsAppButton
                      waID="CUR7YKW3K3RBA1"
                      message={`Hello Sure Imports, I am interested in ${product.productName}. Can you advise on availability or an alternative?`}
                      variant="inline"
                      triggerLabel="Ask Sure Imports support"
                      showInlineIcon
                      triggerClassName="inline-flex items-center gap-2 rounded-full bg-[#1fb85a] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#159447]"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Button
                        onClick={() => handleAddToCart()}
                        disabled={
                          inCart ||
                          product.productStatus === 'unavailable' ||
                          !product.productPrice
                        }
                        className={`flex-1 rounded-2xl py-6 text-sm font-bold shadow-lg transition-all ${
                          inCart
                            ? 'cursor-not-allowed bg-emerald-50 text-emerald-600 shadow-none hover:bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400'
                            : 'bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-500 active:scale-[0.98]'
                        }`}
                      >
                        {inCart ? (
                          <>
                            <CheckCircle2 className="mr-2 h-5 w-5" /> Added to
                            Cart ({cartItem?.quantity})
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="mr-2 h-5 w-5" /> Add to
                            Cart
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={handleBuyNow}
                        disabled={
                          product.productStatus === 'unavailable' ||
                          !product.productPrice
                        }
                        variant="outline"
                        className="flex-1 rounded-2xl border-slate-200 bg-white py-6 text-sm font-bold text-slate-900 hover:bg-slate-50 active:scale-[0.98] dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                      >
                        Buy it Now
                      </Button>
                    </div>

                    <div
                      onClick={() =>
                        router.push(
                          `/dashboard/store/pay-small-small-terms?id=${product.pidProduct}`,
                        )
                      }
                      className="group cursor-pointer overflow-hidden rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50 p-5 transition-all hover:border-purple-300 hover:shadow-md dark:border-purple-900/30 dark:from-purple-900/10 dark:to-indigo-900/10"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm dark:bg-slate-800">
                            <Wallet className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <h2 className="font-bold text-slate-900 dark:text-white">
                              Pay Small Small
                            </h2>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              Lock this item and pay in installments.
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-purple-400 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </>
                )}
              </div>

              {!unavailable && (
                <div className="mb-10 grid grid-cols-2 gap-4 border-y border-slate-100 py-6 dark:border-slate-800">
                  {product.warrantyPeriod && (
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-500" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white">
                          Warranty
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {product.warrantyPeriod === 'MONTHS12'
                            ? '12-month limited warranty'
                            : product.warrantyPeriod.replace(/^MONTHS/, '') +
                              ' months'}
                          {' · '}
                          <Link href="/warranty-policy" className="underline">
                            View policy
                          </Link>
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Truck className="h-5 w-5 shrink-0 text-blue-500" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white">
                        Delivery
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {['phone', 'laptop'].includes(
                          product.productCategory || '',
                        )
                          ? 'Nigeria doorstep delivery included'
                          : 'Pickup & nationwide delivery'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-8">
                {overview && (
                  <div>
                    <h2 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                      Overview
                    </h2>
                    <div className="space-y-3 text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere] dark:text-slate-400">
                      {overview.split(/\n\n+/).map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                )}

                {features.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                      Key Features
                    </h2>
                    <ul className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {features.map((feature, index) => (
                        <li key={index} className="flex gap-3">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#48439B]"
                            aria-hidden="true"
                          />
                          <span className="break-words [overflow-wrap:anywhere]">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {details.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                      Product details
                    </h2>
                    <div className="space-y-2 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
                      {details.map((detail, index) => (
                        <p
                          key={index}
                          className="break-words [overflow-wrap:anywhere]"
                        >
                          {detail}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
                {variantGuide && !unavailable && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Find your {modelName}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Want more storage or another configuration? Explore our
                      {` ${modelName} `}range, then order your preferred phone
                      directly from Sure Imports.
                    </p>
                    <Link
                      href={modelGuidePath}
                      className="mt-5 inline-block text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                    >
                      {isS22Ultra
                        ? 'Read the Samsung Galaxy S22 Ultra buying guide'
                        : `Compare all ${modelName} prices and variants`}
                    </Link>
                  </section>
                )}
                <aside className="rounded-2xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-5 dark:bg-[#48439B]/10">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {guidance.heading}
                  </h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {guidance.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  {['phone', 'laptop'].includes(
                    product.productCategory?.toLowerCase() || '',
                  ) &&
                    !unavailable && (
                      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        We accept eligible returns for assessment, repair or
                        replacement in China. Return shipping and applicable
                        fees may be payable by you. Contact us first so we can
                        guide you through the process.{' '}
                        <Link
                          href="/warranty-policy"
                          className="font-semibold underline underline-offset-4"
                        >
                          View warranty and returns terms
                        </Link>
                        .
                      </p>
                    )}
                  {product.productCategory?.toLowerCase() === 'phone' && (
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-[#48439B] dark:text-indigo-300">
                      <Link
                        href="/shop/compare-phones"
                        className="underline underline-offset-4"
                      >
                        Compare phone models
                      </Link>
                      <Link
                        href="/shop/phone-prices"
                        className="underline underline-offset-4"
                      >
                        See phone prices in Nigeria
                      </Link>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <div className="mt-24 border-t border-slate-200 pt-16 dark:border-slate-800">
              <div className="mb-8 flex items-center justify-between">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  You might also like
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.map((relatedProduct) => (
                  <ProductCard
                    key={relatedProduct.pidProduct}
                    id={relatedProduct.pidProduct}
                    name={relatedProduct.productName || 'Product'}
                    brand={relatedProduct.productBrand || ''}
                    category={relatedProduct.productCategory || ''}
                    priceNGN={Number(relatedProduct.productPrice || 0)}
                    image={resolveMediaUrl(relatedProduct.productImage) || ''}
                    condition={relatedProduct.productCondition}
                    minimumQuantity={relatedProduct.productMOQ}
                  />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
      <CartSidebar
        isOpen={showCartSidebar}
        onClose={() => setShowCartSidebar(false)}
      />
      <Footer />
    </>
  );
}
