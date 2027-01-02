'use client';
import type { CustomerShippingCosts } from '@/lib/procurement/customerShippingCosts';
import RewardCode from '@/app/dashboard/training/RewardCode';
import { unitLandedEstimates } from '@/lib/procurement/unitLandedEstimate';

import { shippingOptionLabel } from '@/lib/shippingPresentation';
import { procurementStatusLabel } from '@/app/dashboard/procurement/constants/order-statuses';
import CancellationPanel from '@/components/procurement/CancellationPanel';

import DeviceShippingSummary, {
  type DeviceShippingSummaryData,
} from '@/components/DeviceShippingSummary';
import React, { useEffect, useState, useRef } from 'react';
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import styles from '../Orders.module.css';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import bankDepositStyles from '@/components/dashboard/BankDepositButton.module.css';
import { Input } from '@/components/ui/input-with-dark-mode';
import Loader from '@/components/uix/Loader';
import { useAuth } from '@/app/context/AuthContext';
import { useNavigationWithAlert } from '@/hooks/useNavigationWithAlert';
import { normalizeProductUrl } from '@/lib/productUrl';

// Icons
import {
  Download,
  Trash2,
  Edit,
  ShieldCheck,
  Ticket,
  AlertCircle,
  Info,
  MapPin,
  Scale,
  Ship,
  Banknote,
  CheckCircle2,
  Wallet,
} from 'lucide-react';

import PaystackProcurementPaymentButton from '@/components/PaystackProcurementPaymentButton';
import {
  DEFAULT_PROCUREMENT_MINIMUM_ORDER_NGN,
  formatNairaAmount,
  normalizeProcurementMinimumOrderNgn,
} from '@/lib/procurement/minimumOrder';

interface ProductData {
  id: number;
  pidUser: string;
  pidProduct: string;
  pidOrder: string;
  productName: string;
  productLink: string;
  productCategory: string;
  productPrice: string;
  productWeight: string;
  shippingMeasurePerUnit?: string;
  productQuantity: string;
  productInfo: string;
  createdAt: string;
}

interface MoreOrdersProps {
  products: ProductData[];
  statusOverride?: string;
}

interface ApiResponse {
  responsex: any;
  successx: boolean;
}

const formatNaira = (value: number) =>
  `₦${Number(value || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function MoreOrders({
  products,
  statusOverride,
}: MoreOrdersProps) {
  const { user } = useAuth();
  const router = useRouter();
  const navigateWithAlert = useNavigationWithAlert();
  const params = useParams<{ statusx: string }>();

  const status = statusOverride || params.statusx || '';
  const status2 = statusOverride || params.statusx || '';
  const showActualShippingBreakdown = [
    'pay-for-shipping',
    'bank-pending-shipping-orders',
    'in-transit',
    'ready-for-pickup',
    'completed',
  ].includes(status);

  const [deviceShipping, setDeviceShipping] =
    useState<DeviceShippingSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDisabled, setIsDisabled] = useState(false);
  const [isDisabled2, setIsDisabled2] = useState(false);
  const [showMinimumOrderModal, setShowMinimumOrderModal] = useState(false);

  const [pidOrder] = useState<string>(products[0]?.pidOrder || '');
  const [actionType, setActionType] = useState<string>('');

  const [getAllProducts, setGetAllProducts] = useState<any[]>([]);
  const [productsTotalPrice, setProductsTotalPrice] = useState<number>(0);
  const [initialTotalCost, initialTotalCostOrder] = useState<number>(0);
  const [productsTotalCount, setProductsTotalCount] = useState<number>(0);
  const [productsTotalWeight, setProductsTotalWeight] = useState<number>(0);

  const [currencyType, setCurrencyType] = useState<string>('...');
  const [exNairaToDollar, setExNairaToDollar] = useState<number>(0);
  const [exYuanToDollar, setExYuanToDollar] = useState<number>(0);
  const [exNairaToYuan, setExNairaToYuan] = useState(0);
  const [directRmbToNgn, setDirectRmbToNgn] = useState(false);

  const [trainingRewardApplied, setTrainingRewardApplied] = useState(false);
  const [rewardBlocked, setRewardBlocked] = useState(false);
  const [serviceCharge, setServiceCharge] = useState<number>(0);
  const [serviceChargeValue, setServiceChargeValue] = useState<number>(0);
  const [vat, setVat] = useState<number>(0);
  const [vatValue, setVatValue] = useState<number>(0);

  const [actualWeightValue, setActualWeightValue] = useState<number>(0);
  const [actualDomesticShippingCostValue, setActualDomesticShippingCostValue] =
    useState<number>(0);
  const [actualInternationalShippingCost, setActualInternationalShippingCost] =
    useState<number>(0);
  const [actualTotalShippingCost, setActualTotalShippingCost] =
    useState<number>(0);

  const [destinationCountry, setDestinationCountry] = useState<string>('...');
  const [shippingPlanName, setShippingPlanName] = useState<string>('...');
  const [shippingPlanRate, setShippingPlanRate] = useState<number>(0);
  const [shippingPlanUnit, setShippingPlanUnit] = useState<'KG' | 'CBM'>('KG');
  const [shippingRateCurrency, setShippingRateCurrency] = useState<
    'USD' | 'NGN'
  >('USD');
  const [usesMeasurementPricing, setUsesMeasurementPricing] = useState(false);
  const [domesticDeliveryComplete, setDomesticDeliveryComplete] =
    useState(true);
  const [domesticDeliveryVersion, setDomesticDeliveryVersion] = useState(1);
  const [confirmedShippingCosts, setConfirmedShippingCosts] =
    useState<CustomerShippingCosts | null>(null);
  const [additionalShippingCost, setAdditionalShippingCost] = useState(0);
  const [domesticShippingCost, setDomesticShippingCost] = useState<number>(0);
  const [estimatedTotalShippingCost, setEstimatedTotalShippingCost] =
    useState<number>(0);
  const [grandTotalCost, setGrandTotalCost] = useState<number>(0);
  const [onHoldDifference, setOnHoldDifference] = useState<number>(0);
  const [paymentDue, setPaymentDue] = useState<number>(0);
  const [paymentDueCurrency, setPaymentDueCurrency] = useState<'USD' | 'NGN'>(
    'USD',
  );
  const [minimumOrderNgn, setMinimumOrderNgn] = useState(
    DEFAULT_PROCUREMENT_MINIMUM_ORDER_NGN,
  );

  const [amountNaira, setAmountNaira] = useState<number>(0);
  const [amountNairaDifference, setAmountNairaDifference] = useState<number>(0);
  const [amountPounds, setAmountPounds] = useState<number>(0);

  const contentRef = useRef<HTMLDivElement>(null);
  const normalizedCurrency = String(currencyType || '')
    .trim()
    .toUpperCase();
  const normalizedDestination = String(destinationCountry || '')
    .trim()
    .toLowerCase();
  const shouldShowNairaRate =
    normalizedDestination.includes('nigeria') && Number(exNairaToDollar) > 0;
  const shouldShowYuanRate =
    normalizedCurrency === 'CNY' && Number(exYuanToDollar) > 0;
  const isWalletEligibleForOrder = normalizedDestination.includes('nigeria');
  const formatOrderAmount = (usd: number) =>
    isWalletEligibleForOrder
      ? `₦${formatCurrency(usd * exNairaToDollar)}`
      : `$${formatCurrency(usd)}`;
  const unitEstimates = unitLandedEstimates({
    products: getAllProducts,
    productsTotalUsd: productsTotalPrice,
    grandTotalUsd: grandTotalCost,
    domesticShippingUsd: domesticShippingCost,
    estimatedShippingUsd: estimatedTotalShippingCost,
    usesMeasurementPricing,
    deviceShipping,
    ngnPerUsd: exNairaToDollar,
  });
  const isSavedNigeriaOrderBelowMinimum =
    status === 'saved' &&
    normalizedDestination.includes('nigeria') &&
    Number(amountNaira || 0) < minimumOrderNgn;
  const returnTo = `/dashboard/procurement/view-orders/${status || 'saved'}`;
  const paymentDueUsd =
    paymentDueCurrency === 'NGN' && exNairaToDollar > 0
      ? paymentDue / exNairaToDollar
      : paymentDue;
  const paymentDueNaira =
    paymentDueCurrency === 'NGN' ? paymentDue : paymentDue * exNairaToDollar;

  function replaceNullWithZero<T>(value: T | null): T | number {
    return value === null ? 0 : value;
  }

  async function getProductsDetails() {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/get-data/procurement-product-data?pidOrder=${pidOrder}`,
        { cache: 'no-store' },
      );
      if (!res.ok) return;

      const data = await res.json();

      if (data.productsGetAll && data.productsGetAll.length > 0) {
        setGetAllProducts(data.productsGetAll);
        setDomesticDeliveryComplete(data.domesticDeliveryComplete !== false);
        setDomesticDeliveryVersion(data.domesticDeliveryVersion || 1);
        setTrainingRewardApplied(Boolean(data.invitationReward));
        setRewardBlocked(Boolean(data.rewardBlocked));
        setDeviceShipping(data.deviceShipping || null);
        setProductsTotalPrice(
          replaceNullWithZero(data.productsTotalPrice) as number,
        );
        initialTotalCostOrder(
          replaceNullWithZero(data.initialTotalCost) as number,
        );
        setProductsTotalCount(
          replaceNullWithZero(data.productsTotalCount) as number,
        );
        setProductsTotalWeight(
          replaceNullWithZero(data.productsTotalWeight) as number,
        );
        setActualWeightValue(replaceNullWithZero(data.actualWeight) as number);
        setConfirmedShippingCosts(data.confirmedShippingCosts || null);
        setAdditionalShippingCost(
          Number(data.actualAdditionalShippingCost || 0),
        );
        setActualDomesticShippingCostValue(
          replaceNullWithZero(data.actualDomesticShippingCost) as number,
        );
        setActualInternationalShippingCost(
          replaceNullWithZero(data.actualInternationalShippingCost) as number,
        );
        setActualTotalShippingCost(
          replaceNullWithZero(data.actualTotalShippingCost) as number,
        );
        setCurrencyType(data.currencyType);
        setExNairaToDollar(replaceNullWithZero(data.exNairaToDollar) as number);
        setExYuanToDollar(replaceNullWithZero(data.exYuanToDollar) as number);
        setExNairaToYuan(Number(data.exNairaToYuan || 0));
        setDirectRmbToNgn(Boolean(data.directRmbToNgn));
        setServiceCharge(replaceNullWithZero(data.serviceCharge) as number);
        setServiceChargeValue(
          replaceNullWithZero(data.serviceChargeValue) as number,
        );
        setVat(replaceNullWithZero(data.vat) as number);
        setVatValue(replaceNullWithZero(data.vatValue) as number);
        setDestinationCountry(data.destinationCountry);
        setShippingPlanName(data.shippingPlanName);
        setShippingPlanRate(
          replaceNullWithZero(data.shippingPlanRate) as number,
        );
        setShippingPlanUnit(data.shippingPlanUnit === 'CBM' ? 'CBM' : 'KG');
        setShippingRateCurrency(
          data.shippingRateCurrency === 'NGN' ? 'NGN' : 'USD',
        );
        setUsesMeasurementPricing(Boolean(data.usesMeasurementPricing));
        setDomesticShippingCost(
          replaceNullWithZero(data.domesticShippingCost) as number,
        );
        setEstimatedTotalShippingCost(
          replaceNullWithZero(data.estimatedTotalShippingCost) as number,
        );
        setAmountNaira(
          (replaceNullWithZero(data.grandTotalCost) as number) *
            (replaceNullWithZero(data.exNairaToDollar) as number),
        );
        setAmountNairaDifference(
          (replaceNullWithZero(data.onHoldDifference) as number) *
            (replaceNullWithZero(data.exNairaToDollar) as number),
        );
        setAmountPounds(
          Number(data.grandTotalCost || 0) * Number(data.exGbpPerUsd || 0),
        );
        setGrandTotalCost(replaceNullWithZero(data.grandTotalCost) as number);
        setOnHoldDifference(
          replaceNullWithZero(data.onHoldDifference) as number,
        );
        setPaymentDue(replaceNullWithZero(data.paymentDue) as number);
        setPaymentDueCurrency(
          data.paymentDueCurrency === 'NGN' ? 'NGN' : 'USD',
        );
        setMinimumOrderNgn(
          normalizeProcurementMinimumOrderNgn(data.minimumOrderNgn),
        );
      } else {
        setGetAllProducts([]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getProductsDetails();
  }, []);

  const showMinimumOrderNotice = () => {
    setShowMinimumOrderModal(true);
  };

  const goToBankPayment = (params: {
    amount: number;
    amountNaira: number;
    status: string;
    newEstimatedTotalShippingCost: number;
    newTotalAmount: number;
    newTotalWeight: number;
  }) => {
    if (isSavedNigeriaOrderBelowMinimum) {
      showMinimumOrderNotice();
      return;
    }

    const query = new URLSearchParams({
      service: 'procurement',
      amount: String(paymentDueUsd),
      amountNaira: String(paymentDueNaira),
      currencyType,
      exNairaToDollar: String(exNairaToDollar),
      destinationCountry,
      status: params.status,
      newEstimatedTotalShippingCost: String(
        params.newEstimatedTotalShippingCost,
      ),
      newTotalAmount: String(params.newTotalAmount),
      newTotalWeight: String(params.newTotalWeight),
      serviceID: pidOrder,
      serviceDescription: 'Pay for General Procurement Service',
      returnTo,
    });

    router.push(`/dashboard/bank-payment/?${query.toString()}`);
  };

  const actionProductDelete = async (pidProductx: string) => {
    try {
      toast.info('Deleting Product...');
      setLoading(true);
      const res = await fetch(
        `/api/crud/procurement-delete-product/${user?.pidUser}/${pidProductx}`,
      );
      if (!res.ok) throw new Error('Failed to delete');
      const data: ApiResponse = await res.json();

      if (data.responsex.status === 'SUCCESS') {
        toast.success(data.responsex.message);
        getProductsDetails();
      } else {
        toast.warning(data.responsex.message);
      }
    } catch (error: any) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const returnOrderNoAction = async () => {
    toast.info('Returning Order...');
    try {
      const res = await fetch(
        `/api/status-processing/procurement-onhold-orders/return-order?pidUser=${user?.pidUser}&pidOrder=${pidOrder}`,
        { method: 'POST' },
      );
      const data = await res.json();
      if (data.statusx === 'SUCCESS') {
        toast.success(data.message);
        router.push('/dashboard/procurement/view-orders/pending');
      } else {
        toast.warning(data.message);
      }
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const returnOrderWithRefund = async () => {
    toast.info('Processing Refund & Returning Order...');
    try {
      const res = await fetch(
        `/api/status-processing/procurement-onhold-orders/refund-order?pidUser=${user?.pidUser}&pidOrder=${pidOrder}`,
        { method: 'POST' },
      );
      const data = await res.json();
      if (data.statusx === 'SUCCESS') {
        toast.success(data.message);
        router.push('/dashboard/procurement/view-orders/pending');
      } else {
        toast.warning(data.message);
      }
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.info('Processing...');

    const formData = new FormData(event.currentTarget);
    formData.append('pidOrder', pidOrder);
    formData.append('pidUser', user?.pidUser as string);
    formData.append('currentStatus', status);
    formData.append('newStatus', actionType);
    formData.append(
      'refundAmount',
      (actualTotalShippingCost - estimatedTotalShippingCost).toString(),
    );
    formData.append('serviceType', 'PROCUREMENT');

    try {
      const res = await fetch('/api/status-processing/procurement', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.statusx === 'SUCCESS') {
        toast.success(data.message);
        router.push('/dashboard/procurement/view-orders/' + actionType);
      } else {
        toast.warning(data.message);
      }
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const payWithWallet = async (payload: {
    amountNaira: number;
    nextStatus: string;
    newTotalAmount?: number;
    newTotalWeight?: number;
    newEstimatedTotalShippingCost?: number;
  }) => {
    if (isSavedNigeriaOrderBelowMinimum) {
      showMinimumOrderNotice();
      return;
    }

    try {
      toast.info('Processing wallet payment...');
      const res = await fetch('/api/pay-from-wallet/procurement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pidUser: user?.pidUser,
          pidOrder,
          amount: paymentDueNaira,
          nextStatus: payload.nextStatus,
          newTotalAmount: payload.newTotalAmount,
          newTotalWeight: payload.newTotalWeight,
          newEstimatedTotalShippingCost: payload.newEstimatedTotalShippingCost,
        }),
      });
      const rawResponseText = await res.text();
      let data: any = null;
      try {
        data = rawResponseText ? JSON.parse(rawResponseText) : null;
      } catch {
        data = null;
      }
      if (!res.ok || data?.statusx !== 'SUCCESS') {
        if (data?.statusx === 'MINIMUM_ORDER_AMOUNT') {
          showMinimumOrderNotice();
          return;
        }
        if (data?.statusx === 'NO_WALLET') {
          toast.warning(data.message || 'Please activate your wallet first.');
          router.push('/dashboard/wallet');
          return;
        }
        if (data?.statusx === 'INSUFFICIENT_WALLET_BALANCE') {
          const walletBalance = Number(data?.meta?.walletBalance ?? 0);
          const requiredAmount = Number(
            data?.meta?.requiredAmount ?? payload.amountNaira,
          );
          const shortfall = Number(
            data?.meta?.shortfall ??
              Math.max(requiredAmount - walletBalance, 0),
          );
          toast.error(
            `Insufficient wallet balance. Balance: ${formatNaira(walletBalance)}. Add: ${formatNaira(shortfall)} to pay ${formatNaira(requiredAmount)}.`,
          );
          return;
        }
        toast.error(
          data?.message ||
            rawResponseText ||
            'Unable to complete wallet payment right now. Please try again.',
        );
        return;
      }

      toast.success(data.message || 'Wallet payment successful');
      router.push(`/dashboard/procurement/view-orders/${payload.nextStatus}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unable to complete wallet payment right now. Please try again.';
      toast.error(errorMessage);
    }
  };

  const [exporting, setExporting] = useState(false);
  const generatePDF = async () => {
    if (!contentRef.current || exporting) return;
    setExporting(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);
      toast.info('Generating Invoice PDF...');
      const canvas = await html2canvas(contentRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const printableWidth = pageWidth - margin * 2;
      const printableHeight = pageHeight - margin * 2;

      const imgWidth = printableWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const totalPages = Math.max(1, Math.ceil(imgHeight / printableHeight));

      for (let pageIndex = 0; pageIndex < totalPages; pageIndex += 1) {
        if (pageIndex > 0) pdf.addPage();

        const sourceY = (canvas.height / totalPages) * pageIndex;
        const sourceHeight = canvas.height / totalPages;

        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = sourceHeight;
        const pageCtx = pageCanvas.getContext('2d');
        if (!pageCtx) continue;

        pageCtx.drawImage(
          canvas,
          0,
          sourceY,
          canvas.width,
          sourceHeight,
          0,
          0,
          canvas.width,
          sourceHeight,
        );

        const pageImgData = pageCanvas.toDataURL('image/png', 1.0);
        const pageImgHeight = (pageCanvas.height * imgWidth) / pageCanvas.width;

        pdf.addImage(
          pageImgData,
          'PNG',
          margin,
          margin,
          imgWidth,
          Math.min(pageImgHeight, printableHeight),
        );
      }

      pdf.save(`Order_${pidOrder}_Invoice.pdf`);
      toast.success('PDF downloaded successfully.');
    } catch {
      toast.error('Unable to export this order. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  if (loading)
    return (
      <div className="p-10">
        <Loader />
      </div>
    );

  return (
    <div
      className={`${styles.manifest} flex min-w-0 flex-col gap-5 p-4 sm:p-6`}
    >
      {showMinimumOrderModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="minimum-order-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="bg-slate-900 p-5 text-white">
              <h2
                id="minimum-order-title"
                className="flex items-center gap-2 text-xl font-bold text-white"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/20">
                  <AlertCircle className="h-5 w-5 text-amber-300" />
                </span>
                Minimum Order Required
              </h2>
              <p className="pt-2 text-sm leading-relaxed text-slate-200">
                We cannot process Nigeria-bound procurement orders below{' '}
                <span className="font-bold text-white">
                  {formatNairaAmount(minimumOrderNgn)}
                </span>
                . Please edit your order and increase the total before choosing
                Paystack, wallet, or bank deposit.
              </p>
            </div>

            <div className="bg-white p-5 dark:bg-slate-900">
              <Button
                onClick={() => setShowMinimumOrderModal(false)}
                className="h-11 w-full rounded-xl bg-indigo-600 font-bold text-white hover:bg-indigo-500"
              >
                Continue
              </Button>
            </div>
          </div>
        </div>
      )}

      {status === 'warehouse-balance-due' && (
        <section className="mb-5 rounded-2xl bg-indigo-50 p-5 dark:bg-indigo-950/30">
          <h3 className="font-semibold">Your shipping balance is available</h3>
          <p className="mt-2 text-sm leading-relaxed">
            Review the agreed shipping plans and invoices in your warehouse
            updates. You can pay now or after arrival. Your shipment can keep
            moving; settle any balance before collection or onward delivery.
          </p>
          <Button asChild className="mt-4">
            <Link
              href={`/dashboard/warehouse?originKind=PROCUREMENT&originId=${encodeURIComponent(pidOrder)}`}
            >
              Review shipping plans and invoices
            </Link>
          </Button>
        </section>
      )}
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Order manifest
        </h3>
        <Button
          onClick={generatePDF}
          disabled={exporting}
          variant="outline"
          className="h-9 rounded-xl border-slate-200 text-xs font-bold dark:border-slate-700"
        >
          <Download className="mr-2 h-4 w-4" />{' '}
          {exporting ? 'Preparing PDF…' : 'Download PDF'}
        </Button>
      </div>

      <div
        ref={contentRef}
        className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        {/* PDF Header (Only really visible/useful in PDF or top of card) */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-5 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Order ID
            </p>
            <p className="break-all font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {pidOrder}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Status
            </p>
            <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
              {procurementStatusLabel(status)}
            </p>
          </div>
        </div>

        <div className="mx-6 mt-6 flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-300"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-indigo-950 dark:text-indigo-100">
              {shippingPlanUnit === 'CBM' ? 'Volume' : 'Weight'} and
              international shipping cost are estimates
            </p>
            <p className="mt-1 text-sm leading-6 text-indigo-900 dark:text-indigo-200">
              The actual {shippingPlanUnit === 'CBM' ? 'volume' : 'weight'} and
              international shipping cost will be determined when your products
              arrive at our warehouse in Guangzhou, China.
            </p>
            <DeviceShippingSummary value={deviceShipping} embedded />
          </div>
        </div>

        {/* 1. Itemized Table */}
        <p
          data-html2canvas-ignore
          className="px-6 pt-5 text-xs text-slate-500 dark:text-slate-400 md:hidden"
        >
          Swipe across the table to see all product details and actions.
        </p>
        <div
          role="region"
          aria-label="Products in this order"
          tabIndex={0}
          className="overflow-x-auto p-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
        >
          {!domesticDeliveryComplete && (
            <p
              role="alert"
              className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950"
            >
              Some supplier delivery charges are to be confirmed. Your current
              total includes only the delivery charges entered. Our buyer
              confirms the actual charges, and any difference is included in
              your order’s reconciliation.
            </p>
          )}
          <p className="mb-4 max-w-3xl text-xs leading-5 text-slate-500 dark:text-slate-400">
            Estimated landed cost per unit includes the product, purchasing fee,
            VAT and estimated shipping. Shared shipping is allocated by
            estimated weight or volume; eligible phones and laptops use their
            per-device rates. Supplier delivery charges still to be confirmed
            are excluded. Final costs may change after warehouse measurements
            and reconciliation.
          </p>
          <table className="w-full min-w-[1120px] text-left text-sm [&_td]:px-3 [&_th]:px-3">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:border-slate-800">
                <th className="pb-3 pl-2">Item</th>
                <th className="pb-3">Unit Price ({currencyType})</th>
                <th className="pb-3">Qty</th>
                <th className="pb-3">
                  Delivery to our China warehouse (
                  {currencyType === 'CNY' ? 'RMB' : currencyType})
                </th>
                <th className="pb-3">
                  {shippingPlanUnit === 'CBM'
                    ? 'CBM per item'
                    : 'Weight per item'}
                </th>
                <th className="pb-3">Total</th>
                <th className="pb-3">
                  Est. landed / unit ({isWalletEligibleForOrder ? 'NGN' : 'USD'}
                  )
                </th>
                {['saved', 'on-hold'].includes(status) && (
                  <th className="pb-3 pr-2 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {getAllProducts.map((datax: any, index: number) => {
                const productUrl = normalizeProductUrl(datax.productLink);

                return (
                  <tr
                    key={datax.pidProduct}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="py-4 pl-2">
                      <div className="line-clamp-1 max-w-[300px] font-semibold text-slate-900 dark:text-white">
                        {datax.productName}
                      </div>
                      {productUrl ? (
                        <a
                          href={productUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="line-clamp-1 max-w-[300px] text-xs text-blue-500 hover:underline"
                        >
                          {productUrl}
                        </a>
                      ) : (
                        <span className="text-xs text-slate-500">
                          Invalid product link
                        </span>
                      )}
                    </td>
                    <td className="py-4 font-medium text-slate-600 dark:text-slate-300">
                      {formatCurrency(datax.productPrice)}
                    </td>
                    <td className="py-4 font-medium text-slate-600 dark:text-slate-300">
                      {datax.productQuantity}
                    </td>
                    <td className="py-4 font-medium text-slate-600 dark:text-slate-300">
                      {datax.domesticDeliveryCost == null
                        ? domesticDeliveryVersion === 1
                          ? 'Original estimate'
                          : 'To be confirmed'
                        : formatCurrency(Number(datax.domesticDeliveryCost))}
                    </td>
                    <td className="py-4 font-medium text-slate-600 dark:text-slate-300">
                      {usesMeasurementPricing
                        ? datax.shippingMeasurePerUnit
                        : datax.productWeight}{' '}
                      {shippingPlanUnit}
                    </td>
                    <td className="py-4 font-bold text-slate-900 dark:text-white">
                      {formatCurrency(
                        datax.productPrice * datax.productQuantity,
                      )}
                    </td>
                    <td className="py-4 font-semibold text-indigo-700 dark:text-indigo-300">
                      {unitEstimates[datax.pidProduct] == null
                        ? 'Unavailable'
                        : formatOrderAmount(unitEstimates[datax.pidProduct])}
                    </td>

                    {['saved', 'on-hold'].includes(status) && (
                      <td className="py-4 pr-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              router.push(
                                `/dashboard/procurement/edit-product/${datax.pidProduct}`,
                              )
                            }
                            aria-label={`Edit ${datax.productName}`}
                            className="h-8 w-8 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              actionProductDelete(datax.pidProduct)
                            }
                            aria-label={`Delete ${datax.productName}`}
                            className="h-8 w-8 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 2. Logistics & Finance Grid */}
        <div className="grid grid-cols-1 divide-y divide-slate-100 border-t border-slate-100 bg-slate-50/50 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/30 md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* Left: Logistics Details */}
          <div className="space-y-6 p-6">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-slate-400" /> Shipping Information
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Destination</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {destinationCountry}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  Est. Total {shippingPlanUnit === 'CBM' ? 'Volume' : 'Weight'}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(productsTotalWeight)} {shippingPlanUnit}
                </span>
              </div>
              {showActualShippingBreakdown && (
                <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                  <span className="font-bold text-slate-500">
                    Actual Confirmed{' '}
                    {shippingPlanUnit === 'CBM' ? 'Volume' : 'Weight'}
                  </span>
                  <span className="font-black text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(actualWeightValue)} {shippingPlanUnit}
                  </span>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-900/30 dark:bg-blue-900/10">
              <div className="mb-2 flex items-center gap-2">
                <Ship className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h4 className="text-xs font-bold uppercase tracking-widest text-blue-900 dark:text-blue-100">
                  {shippingOptionLabel(shippingPlanName, destinationCountry)}
                </h4>
              </div>
              <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                Rate: {shippingRateCurrency === 'NGN' ? '₦' : '$'}
                {Number(shippingPlanRate).toLocaleString()} per{' '}
                {shippingPlanUnit}
              </p>
            </div>

            {/* Exchange Rates Display */}
            <div className="space-y-2 pt-2 text-xs text-slate-500">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest">
                Exchange Rates
              </p>
              {shouldShowYuanRate && (
                <p>1 USD = ¥{formatCurrency(exYuanToDollar)} Yuan</p>
              )}
              {shouldShowNairaRate && (
                <p>1 USD = ₦{formatCurrency(exNairaToDollar)} Naira</p>
              )}
              {shouldShowNairaRate && exNairaToYuan > 0 && (
                <p>1 RMB = ₦{formatCurrency(exNairaToYuan)}</p>
              )}
              {directRmbToNgn && (
                <p>RMB product prices are converted directly to Naira.</p>
              )}
              {!shouldShowYuanRate && !shouldShowNairaRate && (
                <p className="text-slate-400">
                  Exchange rates unavailable for this route.
                </p>
              )}
            </div>
          </div>

          {/* Right: Financial Summary */}
          <div className="space-y-6 p-6">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Banknote className="h-4 w-4 text-slate-400" /> Financial
              Breakdown
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Products Subtotal</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatOrderAmount(productsTotalPrice)}
                </span>
              </div>

              {/* Shipping Breakdowns */}
              {showActualShippingBreakdown ? (
                <>
                  <div className="flex justify-between text-slate-500">
                    <span>Delivery to our China warehouse</span>
                    <span>{formatOrderAmount(domesticShippingCost)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Est. Intl. Shipping</span>
                    <span>
                      {formatOrderAmount(
                        estimatedTotalShippingCost - domesticShippingCost,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Est. Total Shipping
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatOrderAmount(estimatedTotalShippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Actual Domestic Shipping</span>
                    <span>
                      {formatOrderAmount(actualDomesticShippingCostValue)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Actual Intl. Shipping</span>
                    <span>
                      {formatOrderAmount(actualInternationalShippingCost)}
                    </span>
                  </div>
                  {confirmedShippingCosts && (
                    <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Confirmed supplier delivery charges
                      </h4>
                      {confirmedShippingCosts.deliveries.map((c, i) => (
                        <div
                          key={i}
                          className="flex items-start justify-between gap-4 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="break-words">{c.description}</p>
                            {c.products.length > 0 && (
                              <p className="mt-1 text-xs text-slate-500">
                                {c.products.join(' · ')}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 font-medium">
                            {c.currency} {formatCurrency(Number(c.amount))}
                          </span>
                        </div>
                      ))}
                      {confirmedShippingCosts.extras.length > 0 && (
                        <>
                          <h4 className="pt-2 text-sm font-semibold text-slate-900 dark:text-white">
                            Additional charges
                          </h4>
                          {confirmedShippingCosts.extras.map((c, i) => (
                            <div
                              key={i}
                              className="flex items-start justify-between gap-4 text-sm"
                            >
                              <span className="min-w-0 break-words">
                                {c.reason}
                              </span>
                              <span className="shrink-0">
                                RMB {formatCurrency(Number(c.amountRmb))}
                              </span>
                            </div>
                          ))}
                          <div className="flex justify-between gap-4 text-sm font-medium">
                            <span>Additional charges total</span>
                            <span>
                              {formatOrderAmount(additionalShippingCost)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Actual Total Shipping
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatOrderAmount(actualTotalShippingCost)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-slate-500">
                    <span>Delivery to our China warehouse</span>
                    <span>{formatOrderAmount(domesticShippingCost)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Est. Intl. Shipping</span>
                    <span>
                      {formatOrderAmount(
                        estimatedTotalShippingCost - domesticShippingCost,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Est. Total Shipping
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatOrderAmount(estimatedTotalShippingCost)}
                    </span>
                  </div>
                </>
              )}

              {status2 === 'saved' && (
                <RewardCode
                  pidOrder={pidOrder}
                  onApplied={() => {
                    void getProductsDetails();
                  }}
                />
              )}
              {rewardBlocked && (
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  Your invitation reward is attached to another saved order.
                  Complete that order first, or contact our team if you need
                  help.
                </p>
              )}
              {trainingRewardApplied && (
                <div className="rounded-xl bg-primary/10 p-4 text-sm">
                  <p className="font-medium text-primary">
                    Invitation reward applied
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Your purchasing fee is {serviceCharge}%. The saved rate on
                    paid orders is preserved. Purchasing fee amount:{' '}
                    {formatOrderAmount(serviceChargeValue)}. Goods and shipping
                    prices stay the same.
                  </p>
                </div>
              )}
              {/* Fees */}
              <div className="flex justify-between pt-2">
                <span className="text-slate-500">
                  Purchasing fee ({serviceCharge}%)
                </span>
                <span className="text-slate-500">
                  {formatOrderAmount(serviceChargeValue)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">VAT ({vat}%)</span>
                <span className="text-slate-500">
                  {formatOrderAmount(vatValue)}
                </span>
              </div>
            </div>

            {/* Estimated Landed Cost */}
            <div className="rounded-2xl bg-indigo-600 p-5 text-white shadow-lg shadow-indigo-600/20">
              <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-indigo-200">
                Estimated Landed Cost
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                {destinationCountry === 'Nigeria' ? (
                  <span className="break-words text-[40px] font-black leading-none sm:text-3xl">
                    ₦{formatCurrency(grandTotalCost * exNairaToDollar)}
                  </span>
                ) : (
                  <span className="break-words text-[40px] font-black leading-none sm:text-3xl">
                    ${formatCurrency(grandTotalCost)}
                  </span>
                )}
                <div className="max-w-full text-left text-indigo-100 sm:text-right">
                  {destinationCountry === 'Nigeria' && (
                    <p className="break-words text-sm font-semibold leading-tight">
                      ${formatCurrency(grandTotalCost)}
                    </p>
                  )}
                  {currencyType === 'CNY' && (
                    <p className="break-words text-sm font-semibold leading-tight">
                      ¥
                      {formatCurrency(
                        directRmbToNgn && exNairaToYuan > 0
                          ? (grandTotalCost * exNairaToDollar) / exNairaToYuan
                          : grandTotalCost * exYuanToDollar,
                      )}
                    </p>
                  )}
                  {destinationCountry === 'United Kingdom' && (
                    <p className="break-words text-sm font-bold leading-tight">
                      £{formatCurrency(amountPounds)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Differential / Outstanding Calculations */}
            {(status2 === 'on-hold' || showActualShippingBreakdown) && (
              <div
                className={`rounded-xl border p-4 ${
                  (status2 === 'on-hold'
                    ? onHoldDifference
                    : actualTotalShippingCost - estimatedTotalShippingCost) > 0
                    ? 'border-rose-200 bg-rose-50 dark:border-rose-900/30 dark:bg-rose-900/10'
                    : 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/30 dark:bg-emerald-900/10'
                }`}
              >
                {(() => {
                  const diff =
                    status2 === 'on-hold'
                      ? onHoldDifference
                      : actualTotalShippingCost - estimatedTotalShippingCost;
                  const isOwe = diff > 0;
                  return (
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-bold ${isOwe ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}
                      >
                        {isOwe ? 'Outstanding Balance:' : 'Refund Amount:'}
                      </span>
                      <div className="text-right">
                        <span
                          className={`text-lg font-black ${isOwe ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}
                        >
                          ${formatCurrency(Math.abs(diff))}
                        </span>
                        {destinationCountry === 'Nigeria' && (
                          <p
                            className={`text-xs font-bold ${isOwe ? 'text-rose-500' : 'text-emerald-500'}`}
                          >
                            ₦{formatCurrency(Math.abs(diff) * exNairaToDollar)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>

        {/* 3. Actions & Payments Section */}

        {/* SAVED - Initial Payment */}
        {status === 'saved' && (
          <div className="border-t border-slate-100 bg-indigo-50/50 p-6 dark:border-slate-800 dark:bg-indigo-900/10">
            <div className="flex flex-col gap-6">
              <div className="flex-1">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isDisabled}
                    onChange={(e) => setIsDisabled(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Accept Terms & Conditions
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      I agree to the{' '}
                      <Link
                        href="/terms-and-conditions"
                        className="text-indigo-600 hover:underline"
                      >
                        Terms of Service
                      </Link>{' '}
                      to proceed with this payment.
                    </p>
                  </div>
                </label>
              </div>
              <div className={styles.paymentActions}>
                <PaystackProcurementPaymentButton
                  amount={paymentDueUsd}
                  amountNaira={paymentDueNaira}
                  destinationCountry={destinationCountry}
                  totalWeight={productsTotalWeight}
                  email={user?.userEmail || ''}
                  name={user?.userFirstname || ''}
                  phone_number={''}
                  currency={'USD'}
                  payment_type={'CARD'}
                  consumer_id={user?.pidUser || ''}
                  service_id={pidOrder}
                  service_name={'PROCUREMENT'}
                  description={'General Procurement & Shipping Service'}
                  isDisabled={isDisabled && !deviceShipping?.unclassified}
                  nextStatus="pending"
                  enforceMinimumOrderRules
                  minimumOrderNgn={minimumOrderNgn}
                  onMinimumOrderBlocked={showMinimumOrderNotice}
                  className={
                    isDisabled
                      ? 'flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500'
                      : 'flex h-12 cursor-not-allowed items-center justify-center rounded-xl bg-slate-200 px-6 font-bold text-slate-400 dark:bg-slate-800'
                  }
                />
                <Button
                  disabled={
                    !isDisabled || Boolean(deviceShipping?.unclassified)
                  }
                  className={bankDepositStyles.button}
                  onClick={() => {
                    goToBankPayment({
                      amount: grandTotalCost,
                      amountNaira,
                      status,
                      newEstimatedTotalShippingCost: estimatedTotalShippingCost,
                      newTotalAmount: grandTotalCost,
                      newTotalWeight: productsTotalWeight,
                    });
                  }}
                >
                  <Banknote className="mr-2 h-4 w-4" /> Bank Deposit
                </Button>
                {isWalletEligibleForOrder && (
                  <Button
                    disabled={
                      !isDisabled || Boolean(deviceShipping?.unclassified)
                    }
                    className={
                      isDisabled
                        ? 'h-12 rounded-xl bg-emerald-600 px-6 font-bold text-white shadow-md transition hover:bg-emerald-500'
                        : 'h-12 cursor-not-allowed rounded-xl bg-slate-200 px-6 font-bold text-slate-400 dark:bg-slate-800'
                    }
                    title="Pay with wallet"
                    onClick={() =>
                      payWithWallet({
                        amountNaira: amountNaira,
                        nextStatus: 'pending',
                        newTotalAmount: grandTotalCost,
                        newTotalWeight: productsTotalWeight,
                        newEstimatedTotalShippingCost:
                          estimatedTotalShippingCost,
                      })
                    }
                  >
                    <Wallet className="mr-2 h-4 w-4" /> Wallet
                  </Button>
                )}
              </div>
            </div>

            {/* Coupons & Insurance Footer */}
            <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-indigo-100 pt-6 dark:border-indigo-900/30 md:flex-row">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-8 w-8 text-emerald-500" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Comprehensively Insured
                  </p>
                  <p className="text-xs text-slate-500">
                    Your order is protected end-to-end.
                  </p>
                </div>
              </div>
              <div
                className={`${styles.promoCodeField} flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900 md:w-auto`}
              >
                <div className="pl-3">
                  <Ticket className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  data-si-unstyled
                  type="text"
                  aria-label="Promo code"
                  placeholder="Promo code"
                  className="h-10 w-full min-w-0 border-0 bg-transparent px-2 text-sm shadow-none focus:outline-none focus:ring-0 dark:text-white"
                />
                <Button className="h-10 rounded-lg bg-slate-900 px-6 text-xs font-bold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500">
                  Apply
                </Button>
              </div>
            </div>
          </div>
        )}

        {status2 === 'pending' && <CancellationPanel pidOrder={pidOrder} />}

        {/* ON-HOLD Logic (Zero Difference, Outstanding, or Refund) */}
        {status2 === 'on-hold' && (
          <div className="border-t border-slate-100 bg-indigo-50/50 p-6 dark:border-slate-800 dark:bg-indigo-900/10">
            <div className="flex flex-col gap-6">
              {/* Checkbox confirmation required for all ON-HOLD actions */}
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={onHoldDifference > 0 ? isDisabled : isDisabled2}
                  onChange={(e) =>
                    onHoldDifference > 0
                      ? setIsDisabled(e.target.checked)
                      : setIsDisabled2(e.target.checked)
                  }
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Confirm Action
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {onHoldDifference < 0
                      ? 'You will be refunded less a 2.5% inconvenience fee.'
                      : 'I agree to the terms to proceed.'}
                  </p>
                </div>
              </label>

              {/* Actions based on difference */}
              {onHoldDifference === 0 && (
                <Button
                  disabled={!isDisabled2}
                  onClick={returnOrderNoAction}
                  className="h-12 w-full rounded-xl bg-indigo-600 font-bold md:w-auto"
                >
                  Return Order for Processing
                </Button>
              )}

              {onHoldDifference > 0 && (
                <div className={styles.paymentActions}>
                  <PaystackProcurementPaymentButton
                    amount={paymentDueUsd}
                    amountNaira={paymentDueNaira}
                    destinationCountry={destinationCountry}
                    totalWeight={productsTotalWeight}
                    email={user?.userEmail || ''}
                    name={user?.userFirstname || ''}
                    phone_number={''}
                    currency={'USD'}
                    payment_type={'CARD'}
                    consumer_id={user?.pidUser || ''}
                    service_id={pidOrder}
                    service_name={'PROCUREMENT'}
                    description={'General Procurement & Shipping Service'}
                    isDisabled={isDisabled && !deviceShipping?.unclassified}
                    nextStatus="pending"
                    className={
                      isDisabled
                        ? 'flex h-12 flex-1 items-center justify-center rounded-xl bg-indigo-600 px-6 font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500'
                        : 'flex h-12 flex-1 cursor-not-allowed items-center justify-center rounded-xl bg-slate-200 px-6 font-bold text-slate-400 dark:bg-slate-800'
                    }
                  />
                  <Button
                    disabled={
                      !isDisabled || Boolean(deviceShipping?.unclassified)
                    }
                    className={`${bankDepositStyles.button} flex-1`}
                    onClick={() => {
                      goToBankPayment({
                        amount: onHoldDifference,
                        amountNaira: amountNairaDifference,
                        status,
                        newEstimatedTotalShippingCost:
                          estimatedTotalShippingCost,
                        newTotalAmount: grandTotalCost,
                        newTotalWeight: productsTotalWeight,
                      });
                    }}
                  >
                    <Banknote className="mr-2 h-4 w-4" /> Bank Deposit
                  </Button>
                  {isWalletEligibleForOrder && (
                    <Button
                      disabled={
                        !isDisabled || Boolean(deviceShipping?.unclassified)
                      }
                      className={
                        isDisabled
                          ? 'h-12 flex-1 rounded-xl bg-emerald-600 px-6 font-bold text-white shadow-md transition hover:bg-emerald-500'
                          : 'h-12 flex-1 cursor-not-allowed rounded-xl bg-slate-200 px-6 font-bold text-slate-400 dark:bg-slate-800'
                      }
                      title="Pay with wallet"
                      onClick={() =>
                        payWithWallet({
                          amountNaira: amountNairaDifference,
                          nextStatus: 'pending',
                          newTotalAmount: grandTotalCost,
                          newTotalWeight: productsTotalWeight,
                          newEstimatedTotalShippingCost:
                            estimatedTotalShippingCost,
                        })
                      }
                    >
                      <Wallet className="mr-2 h-4 w-4" /> Wallet
                    </Button>
                  )}
                </div>
              )}

              {onHoldDifference < 0 && (
                <Button
                  disabled={!isDisabled2}
                  onClick={returnOrderWithRefund}
                  className="h-12 w-full rounded-xl bg-indigo-600 font-bold md:w-auto"
                >
                  Activate Refund & Process Order
                </Button>
              )}
            </div>
          </div>
        )}

        {/* PAY FOR SHIPPING - Owe vs Refund */}
        {status === 'pay-for-shipping' && (
          <div className="border-t border-slate-100 bg-indigo-50/50 p-6 dark:border-slate-800 dark:bg-indigo-900/10">
            {actualTotalShippingCost - estimatedTotalShippingCost > 0 ? (
              // User owes money
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <label className="flex flex-1 cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isDisabled}
                    onChange={(e) => setIsDisabled(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Accept Terms & Conditions
                    </p>
                  </div>
                </label>
                <div className={styles.paymentActions}>
                  <PaystackProcurementPaymentButton
                    amount={paymentDueUsd}
                    amountNaira={paymentDueNaira}
                    destinationCountry={destinationCountry}
                    totalWeight={productsTotalWeight}
                    email={user?.userEmail || ''}
                    name={user?.userFirstname || ''}
                    phone_number={''}
                    currency={'USD'}
                    payment_type={'CARD'}
                    consumer_id={user?.pidUser || ''}
                    service_id={pidOrder}
                    service_name={'PROCUREMENT'}
                    description={'General Procurement & Shipping Service'}
                    isDisabled={isDisabled && !deviceShipping?.unclassified}
                    nextStatus="in-transit"
                    className={
                      isDisabled
                        ? 'flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500'
                        : 'flex h-12 cursor-not-allowed items-center justify-center rounded-xl bg-slate-200 px-6 font-bold text-slate-400 dark:bg-slate-800'
                    }
                  />
                  <Button
                    disabled={
                      !isDisabled || Boolean(deviceShipping?.unclassified)
                    }
                    className={bankDepositStyles.button}
                    onClick={() => {
                      goToBankPayment({
                        amount:
                          actualTotalShippingCost - estimatedTotalShippingCost,
                        amountNaira:
                          (actualTotalShippingCost -
                            estimatedTotalShippingCost) *
                          exNairaToDollar,
                        status,
                        newEstimatedTotalShippingCost:
                          estimatedTotalShippingCost,
                        newTotalAmount: grandTotalCost,
                        newTotalWeight: productsTotalWeight,
                      });
                    }}
                  >
                    <Banknote className="mr-2 h-4 w-4" /> Bank Deposit
                  </Button>
                  {isWalletEligibleForOrder && (
                    <Button
                      disabled={
                        !isDisabled || Boolean(deviceShipping?.unclassified)
                      }
                      className={
                        isDisabled
                          ? 'h-12 rounded-xl bg-emerald-600 px-6 font-bold text-white shadow-md transition hover:bg-emerald-500'
                          : 'h-12 cursor-not-allowed rounded-xl bg-slate-200 px-6 font-bold text-slate-400 dark:bg-slate-800'
                      }
                      title="Pay with wallet"
                      onClick={() =>
                        payWithWallet({
                          amountNaira:
                            (actualTotalShippingCost -
                              estimatedTotalShippingCost) *
                            exNairaToDollar,
                          nextStatus: 'in-transit',
                          newTotalAmount: grandTotalCost,
                          newTotalWeight: productsTotalWeight,
                          newEstimatedTotalShippingCost:
                            estimatedTotalShippingCost,
                        })
                      }
                    >
                      <Wallet className="mr-2 h-4 w-4" /> Wallet
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              // User gets a refund
              <form
                onSubmit={handleSubmit}
                className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center"
              >
                <label className="flex flex-1 cursor-pointer items-start gap-3">
                  <input
                    required
                    type="checkbox"
                    checked={isDisabled}
                    onChange={(e) => setIsDisabled(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Accept Terms & Conditions
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Accept the refund value and move to shipping.
                    </p>
                  </div>
                </label>
                <Button
                  type="submit"
                  disabled={
                    !isDisabled || Boolean(deviceShipping?.unclassified)
                  }
                  onClick={() => setActionType('in-transit')}
                  className="h-12 rounded-xl bg-indigo-600 px-8 font-bold text-white shadow-lg transition hover:bg-indigo-500"
                >
                  Process Refund & Ship Order
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
