import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import Link from 'next/link';
import {
  Smartphone,
  Laptop,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';

export default function WarrantyPolicy() {
  const phoneWarrantyFeatures = [
    { title: '12 months warranty', description: 'From delivery date' },
    {
      title: 'Motherboard coverage',
      description: 'Internal components protected',
    },
    {
      title: 'Quality assurance',
      description: 'Brand new and pre-owned devices',
    },
  ];

  const laptopWarrantyFeatures = [
    {
      title: '3-12 months warranty',
      description: '3 months pre-owned, 12 months new',
    },
    {
      title: 'Motherboard coverage',
      description: 'Internal processor-related issues',
    },
    {
      title: 'Professional support',
      description: 'Expert technical assistance',
    },
  ];

  const fayaProducts = [
    { name: 'FAYA Charging Cable', warranty: '12 months' },
    { name: 'FAYA Charger', warranty: '12 months' },
    { name: 'FAYA Power banks', warranty: '12 months' },
    { name: 'FAYA Phone', warranty: '12 months' },
  ];

  const phoneExclusions = [
    'Screen damage (cracks, dead pixels, discoloration, touch malfunctions)',
    'Water or liquid damage',
    'Battery degradation due to age or misuse',
    'Physical damage, including dents, broken buttons, charging port damage, or audio issues caused by mishandling',
    'Software or operating system issues caused by third-party apps or modifications',
  ];

  const laptopExclusions = [
    'Screen damage or flickering',
    'Keyboard and trackpad issues caused by spills or physical wear',
    'Hinge breakage or casing cracks',
    'Battery or charger-related issues',
    'Any software-related problems, including viruses or corrupted files',
  ];

  const voidConditions = [
    'Evidence of physical damage or tampering',
    'Exposure to moisture or water',
    'Use of non-original chargers or accessories',
    'Repairs carried out by unauthorized technicians',
    "Rooting, jailbreaking, or altering the device's operating system",
  ];

  const notCovered = [
    'Products without sufficient proof of purchase',
    'Lost or stolen products',
    'Items that have expired their warranty period',
    'Non quality-related issues',
    'Free products',
    'Repairs through 3rd parties',
    'Damage from outside sources',
    'Damage from misuse of products (including, but not limited to: falls, extreme temperatures, water, operating devices improperly)',
  ];

  return (
    <div className="bg-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700 bg-gradient-to-b from-slate-800 to-slate-900">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="mb-4 text-3xl font-bold text-white lg:text-4xl">
              Warranty{' '}
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                Policy
              </span>
            </h1>
            <p className="text-xl text-gray-300">
              Quality assurance and protection for all Sure Imports products
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        {/* Introduction */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-white">
              <Shield className="h-5 w-5 text-blue-400" />
              <span>Phone & Laptops Warranty Policy</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-300">
            <p>
              At Sure Imports, we stand by the quality of the devices we ship —
              whether brand new or pre-owned. We are committed to ensuring our
              customers enjoy peace of mind with every purchase.
            </p>
          </CardContent>
        </Card>

        {/* Phones and Tablets Warranty */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-white">
              <Smartphone className="h-5 w-5 text-blue-400" />
              <span>Phones and Tablets</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Features */}
            <div className="grid gap-4 md:grid-cols-3">
              {phoneWarrantyFeatures.map((feature, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/50 p-4"
                >
                  <h4 className="mb-1 font-semibold text-white">
                    {feature.title}
                  </h4>
                  <p className="text-sm text-gray-400">{feature.description}</p>
                </div>
              ))}
            </div>

            {/* Coverage */}
            <div>
              <h4 className="mb-3 flex items-center space-x-2 font-semibold text-white">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span>Coverage</span>
              </h4>
              <p className="text-gray-300">
                Motherboard and internal components
              </p>
            </div>

            {/* Exclusions */}
            <div>
              <h4 className="mb-3 flex items-center space-x-2 font-semibold text-white">
                <XCircle className="h-4 w-4 text-red-400" />
                <span>Exclusions</span>
              </h4>
              <ul className="space-y-2">
                {phoneExclusions.map((exclusion, index) => (
                  <li
                    key={index}
                    className="flex items-start text-sm text-gray-300"
                  >
                    <span className="mr-3 mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400"></span>
                    {exclusion}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Laptops Warranty */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-white">
              <Laptop className="h-5 w-5 text-blue-400" />
              <span>Laptops (Brand New and Pre-owned Only)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Features */}
            <div className="grid gap-4 md:grid-cols-3">
              {laptopWarrantyFeatures.map((feature, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/50 p-4"
                >
                  <h4 className="mb-1 font-semibold text-white">
                    {feature.title}
                  </h4>
                  <p className="text-sm text-gray-400">{feature.description}</p>
                </div>
              ))}
            </div>

            {/* Coverage */}
            <div>
              <h4 className="mb-3 flex items-center space-x-2 font-semibold text-white">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span>Coverage</span>
              </h4>
              <p className="text-gray-300">
                Motherboard and internal processor-related issues
              </p>
            </div>

            {/* Exclusions */}
            <div>
              <h4 className="mb-3 flex items-center space-x-2 font-semibold text-white">
                <XCircle className="h-4 w-4 text-red-400" />
                <span>Exclusions</span>
              </h4>
              <ul className="space-y-2">
                {laptopExclusions.map((exclusion, index) => (
                  <li
                    key={index}
                    className="flex items-start text-sm text-gray-300"
                  >
                    <span className="mr-3 mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400"></span>
                    {exclusion}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Warranty Void Conditions */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-white">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
              <span>Warranty Becomes Void Under These Conditions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {voidConditions.map((condition, index) => (
                <li
                  key={index}
                  className="flex items-start text-sm text-gray-300"
                >
                  <span className="mr-3 mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-yellow-400"></span>
                  {condition}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Warranty Claims Process */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-white">
              <Clock className="h-5 w-5 text-blue-400" />
              <span>Warranty Claims Process</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {process.env.NEXT_PUBLIC_WARRANTY_ENABLED === '1' && (
              <Link href="/claim-warranty" className="si-button si-button-default si-button-primary inline-flex items-center justify-center border px-5 py-3">
                Start a warranty claim
              </Link>
            )}
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
              <ol className="list-inside list-decimal space-y-3 text-gray-300">
                <li>
                  <strong>Submit your claim:</strong> For a retail phone or laptop, {process.env.NEXT_PUBLIC_WARRANTY_ENABLED === '1' ? <Link href="/claim-warranty" className="text-blue-400 underline underline-offset-4 transition-colors hover:text-blue-300">start a warranty claim online</Link> : <Link href="/contact-us#contact-options" className="text-blue-400 underline underline-offset-4 transition-colors hover:text-blue-300">contact our team</Link>}. Sign in with the account used for your purchase and provide your order reference or invoice, a clear description of the fault, any troubleshooting steps, and supporting photos or documents. You can follow an online claim and receive updates in your warranty dashboard.
                </li>
                <li>
                  <strong>Assessment and return instructions:</strong> We will review your purchase and the reported fault, and may ask for further checks or a device inspection. If a return is required, we will confirm the approved collection or delivery arrangements to our Lagos office. Eligible devices may be sent to China for repair or replacement. Do not send your device until we provide instructions. Any shipping, local installation or other applicable fees will be itemised for your agreement before you proceed.
                </li>
                <li>
                  <strong>Repair or replacement:</strong> Once the fault is verified as covered, we will confirm the appropriate solution: a covered repair, a replacement part or device, or, in rare cases where repair or replacement is not possible, a refund. Covered repairs and replacement parts carry no charge; agreed shipping, local installation and other applicable fees remain payable. Follow your online claim for progress updates and return delivery arrangements.
                </li>
              </ol>
            </div>
            <p className="text-sm leading-relaxed text-gray-300">
              Need help with your purchase record, or claiming for another product? <Link href="/contact-us#contact-options" className="text-blue-400 underline underline-offset-4 transition-colors hover:text-blue-300">Contact our team</Link> for assistance.
            </p>
          </CardContent>
        </Card>

        {/* Note on Screens */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">
              Note on Screens and External Damage
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-300">
            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
              <p>
                Screens are not covered under warranty due to their fragile
                nature and vulnerability to damage from drops, pressure, or
                spills. Similarly, any external parts damaged by user
                mishandling are not covered. We encourage all customers to use
                protective cases and handle devices with care.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* FAYA Warranty Policy */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">FAYA Warranty Policy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-gray-300">
              Sure Importers Limited provides a straightforward warranty for all
              FAYA products that is processed in the most hassle-free way
              possible. Please refer to the Warranty Timeline section below for
              the warranty timelines of various products, as warranty periods
              may differ according to products.
            </p>
            <p className="text-sm text-gray-400">
              This limited warranty provided by the manufacturer in no way
              affects a potential statutory warranty provided by law.
            </p>

            {/* FAYA Product Timelines */}
            <div>
              <h4 className="mb-4 font-semibold text-white">
                Warranty Timelines
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                {fayaProducts.map((product, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/50 p-4"
                  >
                    <span className="text-gray-300">{product.name}</span>
                    <span className="font-semibold text-blue-400">
                      {product.warranty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAYA Warranty Claims */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">
              Warranty Claims for Quality-Related Issues
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-300">
            <p>
              All quality-related defects on items sold directly by Sure
              Importers Limited or Sure Importers Limited's authorized resellers
              are covered by an extensive warranty, starting from the date of
              purchase.
            </p>
            <p>
              Quality-related warranty claims on purchases made through Sure
              Importers Limited's authorized distributors and retailers are
              handled through Sure Importers Limited.
            </p>
            <p>
              For quality-related warranty claims, items will be replaced with a
              factory-serviced pre-owned model of equal value when available, otherwise
              a new item will be sent. In situations where a replacement is not
              an available or preferred option, Sure Importers Limited will
              offer a partial refund according to the usage time of the device.
            </p>
            <p>
              Warranties on all replacements follow the same warranty timeframe
              of the original defective item. Warranties on products are void
              after having been fully refunded.
            </p>
          </CardContent>
        </Card>

        {/* Warranty Claim Process */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Warranty Claim Process</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-white">Requirements:</h4>
              <ol className="list-inside list-decimal space-y-2 text-gray-300">
                <li>Buyer must provide sufficient proof of purchase</li>
                <li>
                  Sure Importers must document what happens when buyers
                  troubleshoot the product
                </li>
                <li>
                  The defective item's serial number and/or visible proof
                  depicting the defect are required
                </li>
                <li>
                  It may be necessary to return an item for quality inspection
                </li>
                <li>
                  For defective items that Sure Importers needs to have
                  returned, warranties on those replacements are voided if the
                  wrong item is returned to Sure Importers or if the defective
                  item is not returned
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-white">
                Valid Proof of Purchase:
              </h4>
              <ul className="ml-4 list-inside list-disc space-y-2 text-gray-300">
                <li>
                  Order number from online purchases made through Sure Importers
                  or Sure Importers' authorized dealers
                </li>
                <li>Sales invoice</li>
                <li>
                  Dated sales receipt from an authorized Sure Importers dealer
                  that shows a description of the product along with its price
                </li>
              </ul>
              <p className="text-sm text-gray-400">
                Please note that more than one type of proof of purchase may be
                required to process a warranty claim (such as receipt of money
                transfer and confirmation of address item was originally shipped
                to).
              </p>
            </div>

            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-gray-300">
                <strong>Important:</strong> Warranty claims for product defects
                expire 90 days after opening a warranty claim. It is not
                possible to process a warranty claim for items that have expired
                their original warranty timeframe or 90-day warranty claim
                request period, whichever is longer.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Costs */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">
              Delivery Costs (Buyer Responsibility)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-gray-300">
              Delivery cost must be covered by buyer in the following
              situations:
            </p>
            <ul className="ml-4 list-inside list-disc space-y-2 text-gray-300">
              <li>
                Returning products for any reason other than a proven defect
              </li>
              <li>
                Warranty claims on items taken outside the original country of
                purchase
              </li>
              <li>Buyer's accidental returns</li>
              <li>Returning personal items</li>
              <li>
                Returning items claimed to have defects but found by Sure
                Importers' quality control to be in working condition
              </li>
              <li>Returning defective items in international shipping</li>
              <li>
                Costs associated with unauthorized returns (any returns made
                outside of the approved warranty process)
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Not Covered */}
        <Card className="border-slate-700/50 bg-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-white">
              <XCircle className="h-5 w-5 text-red-400" />
              <span>Not Covered Under Warranty</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {notCovered.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start text-sm text-gray-300"
                >
                  <span className="mr-3 mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400"></span>
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
