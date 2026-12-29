import type { StorefrontLang } from "@/components/storefront/storefront-content";

export const STOREFRONT_BULK_CONFIG = {
  minQuantity: 10,
  defaultQuantity: 50,
  quantityStep: 10,
  presets: [50, 100, 200] as const,
  initialLimit: 8,
  loadMoreLimit: 8,
} as const;

export interface StorefrontSareeProduct {
  id: string;
  name: string;
  sku: string;
  size: string | null;
  fabric: string | null;
  color: string | null;
  pattern: string | null;
  defaultPrice: number;
  stockQuantity: number;
  imageUrl: string | null;
}

export interface SareeFilterOptions {
  fabrics: string[];
  colors: string[];
  sizes: string[];
}

export interface SareeSectionCopy {
  heading: string;
  subtitle: string;
  searchPlaceholder: string;
  sortAndFilter: string;
  sortLabel: string;
  sortOptions: {
    newest: string;
    nameAsc: string;
    nameDesc: string;
    priceAsc: string;
    priceDesc: string;
  };
  fabricLabel: string;
  colorLabel: string;
  sizeLabel: string;
  allOption: string;
  resetFilters: string;
  wholesalePriceLabel: string;
  priceOnRequest: string;
  bulkQuantityLabel: string;
  moreDetails: string;
  addToCart: string;
  addedToCart: string;
  pcsUnit: string;
  minQtyError: string;
  stockLimitError: string;
  requestBulkQuote: string;
  viewMoreSarees: string;
  loadingMore: string;
  emptyTitle: string;
  emptySubtitle: string;
  clearSearch: string;
  errorTitle: string;
  retry: string;
  modal: {
    title: string;
    subtitle: string;
    skuLabel: string;
    selectedQtyLabel: string;
    estimatedTotalLabel: string;
    customerNameLabel: string;
    customerNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    instructionsLabel: string;
    instructionsPlaceholder: string;
    submitButton: string;
    submittingButton: string;
    cancelButton: string;
    closeButton: string;
    successTitle: string;
    successMessage: string;
    referenceLabel: string;
    requiredError: string;
    networkError: string;
  };
}

export const SAREE_SECTION_COPY: Record<StorefrontLang, SareeSectionCopy> = {
  en: {
    heading: "Wholesale Saree Collection",
    subtitle: "Choose your preferred designs and order in bulk for Zakat and charity.",
    searchPlaceholder: "Search by model",
    sortAndFilter: "Sort & Filter",
    sortLabel: "Sort by",
    sortOptions: {
      newest: "Newest First",
      nameAsc: "Model (A–Z)",
      nameDesc: "Model (Z–A)",
      priceAsc: "Price (Low to High)",
      priceDesc: "Price (High to Low)",
    },
    fabricLabel: "Fabric",
    colorLabel: "Color",
    sizeLabel: "Length / Size",
    allOption: "All",
    resetFilters: "Reset Filters",
    wholesalePriceLabel: "Wholesale price",
    priceOnRequest: "Price on request",
    bulkQuantityLabel: "Bulk quantity (pcs)",
    moreDetails: "More Details",
    addToCart: "Add to Cart",
    addedToCart: "Added",
    pcsUnit: "pcs",
    minQtyError: `Minimum bulk order is ${STOREFRONT_BULK_CONFIG.minQuantity} pcs.`,
    stockLimitError: "Exceeds available stock",
    requestBulkQuote: "Request Bulk Quote",
    viewMoreSarees: "View More Sarees",
    loadingMore: "Loading...",
    emptyTitle: "No sarees found",
    emptySubtitle: "Try adjusting your search or filter criteria.",
    clearSearch: "Clear Filters",
    errorTitle: "Could not load saree collection",
    retry: "Try Again",
    modal: {
      title: "Request Bulk Quote",
      subtitle: "Submit your wholesale inquiry and our team will contact you shortly.",
      skuLabel: "Model / SKU",
      selectedQtyLabel: "Selected Quantity",
      estimatedTotalLabel: "Estimated Total",
      customerNameLabel: "Customer / Organization Name",
      customerNamePlaceholder: "e.g. Rahim Uddin / Al-Falah Foundation",
      phoneLabel: "Phone Number",
      phonePlaceholder: "017XXXXXXXX",
      addressLabel: "Delivery Address",
      addressPlaceholder: "House, Road, Area, District",
      instructionsLabel: "Additional Instructions",
      instructionsPlaceholder: "Preferred delivery date, packaging notes, or Zakat distribution details (optional)",
      submitButton: "Submit Bulk Inquiry",
      submittingButton: "Submitting...",
      cancelButton: "Cancel",
      closeButton: "Done",
      successTitle: "Bulk Inquiry Submitted",
      successMessage: "Your wholesale inquiry has been recorded. Our team will reach out to confirm pricing and delivery.",
      referenceLabel: "Inquiry Reference",
      requiredError: "Please fill in customer name, phone number, and delivery address.",
      networkError: "Unable to submit inquiry right now. Please try again.",
    },
  },
  bn: {
    heading: "পাইকারি শাড়ি সংগ্রহ",
    subtitle: "যাকাত ও দানের জন্য আপনার পছন্দের ডিজাইন বেছে নিয়ে পাইকারি অর্ডার করুন।",
    searchPlaceholder: "মডেল বা নাম দিয়ে খুঁজুন",
    sortAndFilter: "সাজান ও ফিল্টার",
    sortLabel: "সাজানোর ক্রম",
    sortOptions: {
      newest: "নতুন আগে",
      nameAsc: "মডেল (A–Z)",
      nameDesc: "মডেল (Z–A)",
      priceAsc: "দাম (কম থেকে বেশি)",
      priceDesc: "দাম (বেশি থেকে কম)",
    },
    fabricLabel: "কাপড় / ফ্যাব্রিক",
    colorLabel: "রঙ",
    sizeLabel: "দৈর্ঘ্য / সাইজ",
    allOption: "সবগুলো",
    resetFilters: "ফিল্টার রিসেট",
    wholesalePriceLabel: "পাইকারি মূল্য",
    priceOnRequest: "দাম আলোচনা সাপেক্ষ",
    bulkQuantityLabel: "বাল্ক পরিমাণ (পিস)",
    moreDetails: "বিস্তারিত",
    addToCart: "কার্টে যোগ করুন",
    addedToCart: "যোগ হয়েছে",
    pcsUnit: "পিস",
    minQtyError: `সর্বনিম্ন বাল্ক অর্ডার ${STOREFRONT_BULK_CONFIG.minQuantity} পিস।`,
    stockLimitError: "উপলব্ধ স্টকের চেয়ে বেশি",
    requestBulkQuote: "পাইকারি কোটেশন নিন",
    viewMoreSarees: "আরও শাড়ি দেখুন",
    loadingMore: "লোড হচ্ছে...",
    emptyTitle: "কোনো শাড়ি পাওয়া যায়নি",
    emptySubtitle: "অনুগ্রহ করে আপনার সার্চ বা ফিল্টার পরিবর্তন করে চেষ্টা করুন।",
    clearSearch: "ফিল্টার মুছুন",
    errorTitle: "শাড়ি সংগ্রহ লোড করা যায়নি",
    retry: "আবার চেষ্টা করুন",
    modal: {
      title: "পাইকারি কোটেশন অনুরোধ",
      subtitle: "আপনার বাল্ক অর্ডারের তথ্য দিন, আমাদের টিম শীঘ্রই যোগাযোগ করবে।",
      skuLabel: "মডেল / SKU",
      selectedQtyLabel: "নির্বাচিত পরিমাণ",
      estimatedTotalLabel: "আনুমানিক মোট",
      customerNameLabel: "গ্রাহক বা প্রতিষ্ঠানের নাম",
      customerNamePlaceholder: "যেমন: রহিম উদ্দিন / আল-ফালাহ ফাউন্ডেশন",
      phoneLabel: "মোবাইল নম্বর",
      phonePlaceholder: "017XXXXXXXX",
      addressLabel: "ডেলিভারি ঠিকানা",
      addressPlaceholder: "বাড়ি, রোড, এলাকা, জেলা",
      instructionsLabel: "অতিরিক্ত নির্দেশনা",
      instructionsPlaceholder: "ডেলিভারির সময়, প্যাকেজিং বা যাকাত সংক্রান্ত কোনো নির্দেশনা (ঐচ্ছিক)",
      submitButton: "বাল্ক ইনকোয়ারি পাঠান",
      submittingButton: "পাঠানো হচ্ছে...",
      cancelButton: "বাতিল",
      closeButton: "সম্পন্ন",
      successTitle: "বাল্ক ইনকোয়ারি জমা হয়েছে",
      successMessage: "আপনার পাইকারি অর্ডার অনুরোধটি সংরক্ষিত হয়েছে। দাম ও ডেলিভারি নিশ্চিত করতে আমাদের টিম যোগাযোগ করবে।",
      referenceLabel: "রেফারেন্স নম্বর",
      requiredError: "অনুগ্রহ করে নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানা লিখুন।",
      networkError: "এই মুহূর্তে অনুরোধ পাঠানো যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।",
    },
  },
};
