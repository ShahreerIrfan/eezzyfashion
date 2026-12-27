"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronLeft,
  FolderOpen,
  ImagePlus,
  Info,
  Layers,
  Loader2,
  PenSquare,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";
import {
  Button,
  Input,
  Select,
  Textarea,
  Toast,
} from "@/components/ui";

interface CategoryOption {
  id: string;
  name: string;
}

interface UploadedFileOption {
  filename: string;
  url: string;
}

interface AddProductClientProps {
  user: NavUser;
  categories: CategoryOption[];
}

function FormFieldLabel({
  htmlFor,
  label,
  required,
  hint,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink"
    >
      <span>
        {label}
        {required && <span className="ml-0.5 text-danger-solid">*</span>}
      </span>
      {hint && (
        <span title={hint} className="inline-flex text-ink-subtle">
          <Info className="h-3.5 w-3.5" />
        </span>
      )}
    </label>
  );
}

export function AddProductClient({ user, categories }: AddProductClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Basic info
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");

  // Organization & Fashion attributes
  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("EezzyFashion");
  const [fabric, setFabric] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [pattern, setPattern] = useState("");
  const [occasion, setOccasion] = useState("");
  const [tags, setTags] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Media
  const [imageUrl, setImageUrl] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileOption[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Pricing & inventory
  const [defaultPrice, setDefaultPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/uploads/products")
      .then((res) => (res.ok ? res.json() : { files: [] }))
      .then((data) => {
        if (active) setUploadedFiles(data.files || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleImageUpload(file: File | null) {
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads/products", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(data.error || "Image upload failed", "error");
        return;
      }
      setImageUrl(data.url);
      setUploadedFiles((prev) => [
        { filename: data.filename, url: data.url },
        ...prev.filter((f) => f.url !== data.url),
      ]);
      notify("Product image uploaded", "success");
    } catch {
      notify("Network error while uploading image", "error");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (!sku.trim()) {
      setError("SKU is required.");
      return;
    }

    const parsedPrice = Number(defaultPrice || 0);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError("Sale price must be a non-negative number.");
      return;
    }

    const parsedCompare = compareAtPrice.trim() ? Number(compareAtPrice) : null;
    if (parsedCompare !== null && (Number.isNaN(parsedCompare) || parsedCompare < 0)) {
      setError("Compare-at price must be a valid non-negative number.");
      return;
    }

    const parsedCost = costPrice.trim() ? Number(costPrice) : null;
    if (parsedCost !== null && (Number.isNaN(parsedCost) || parsedCost < 0)) {
      setError("Cost price must be a valid non-negative number.");
      return;
    }

    const parsedStock = Math.max(0, Math.floor(Number(stockQuantity || 0) || 0));

    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          sku: sku.trim(),
          categoryId: categoryId || null,
          defaultPrice: parsedPrice,
          compareAtPrice: parsedCompare,
          costPrice: parsedCost,
          stockQuantity: parsedStock,
          brand: brand.trim() || null,
          fabric: fabric.trim() || null,
          color: color.trim() || null,
          size: size.trim() || null,
          pattern: pattern.trim() || null,
          occasion: occasion.trim() || null,
          tags: tags.trim() || null,
          imageUrl: imageUrl.trim() || null,
          description: description.trim() || null,
          isActive,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create product.");
        return;
      }

      notify(`Product "${data.product?.name || name}" created`, "success");
      router.push("/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell user={user}>
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onDismiss={() => setToast(null)}
      />

      <div className="w-full space-y-6">
        {/* Top Breadcrumb & Title */}
        <div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted transition hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Products
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
            Add New Product
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Fill in the details to create a new product listing
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger-ink">
              {error}
            </div>
          )}

          {/* Card 1: Basic Information */}
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                <PenSquare className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-ink">Basic Information</h2>
                <p className="text-xs text-ink-muted">
                  Product name, SKU and descriptions
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <FormFieldLabel
                    htmlFor="prod-name"
                    label="Name"
                    required
                    hint="Customer-facing product title"
                  />
                  <Input
                    id="prod-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter product name"
                    className="h-11 rounded-xl px-4"
                  />
                </div>
                <div>
                  <FormFieldLabel
                    htmlFor="prod-sku"
                    label="SKU / Product Code"
                    required
                    hint="Unique identifier for orders and inventory"
                  />
                  <Input
                    id="prod-sku"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. EF-SHR-204"
                    className="h-11 rounded-xl px-4"
                  />
                </div>
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-desc"
                  label="Description"
                  hint="Detailed fabric, sizing and care information"
                />
                <Textarea
                  id="prod-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a detailed product description..."
                  className="rounded-xl px-4 py-3"
                />
              </div>
            </div>
          </section>

          {/* Card 2: Organization & Fashion Attributes */}
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft text-violet-solid">
                <FolderOpen className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-ink">
                  Organization &amp; Fashion Attributes
                </h2>
                <p className="text-xs text-ink-muted">
                  Categorize and specify apparel attributes for the product
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <FormFieldLabel
                  htmlFor="prod-category"
                  label="Category"
                  hint="Shared product category"
                />
                <Select
                  id="prod-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-11 rounded-xl px-4"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-brand"
                  label="Brand"
                  hint="Collection or house brand"
                />
                <Input
                  id="prod-brand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. EezzyFashion"
                  className="h-11 rounded-xl px-4"
                />
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-fabric"
                  label="Fabric / Material"
                  hint="Primary cloth or weave material"
                />
                <Input
                  id="prod-fabric"
                  list="fabric-options"
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  placeholder="e.g. Cotton, Jamdani, Silk"
                  className="h-11 rounded-xl px-4"
                />
                <datalist id="fabric-options">
                  <option value="Cotton" />
                  <option value="Half Silk" />
                  <option value="Pure Silk" />
                  <option value="Jamdani" />
                  <option value="Muslin" />
                  <option value="Linen" />
                  <option value="Georgette" />
                </datalist>
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-color"
                  label="Color"
                  hint="Primary shade or color variant"
                />
                <Input
                  id="prod-color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="e.g. Emerald Green, Maroon"
                  className="h-11 rounded-xl px-4"
                />
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-size"
                  label="Size / Measurement"
                  hint="Garment size or saree/lungi length"
                />
                <Input
                  id="prod-size"
                  list="size-options"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="e.g. Free Size, 12 Haat, L / XL"
                  className="h-11 rounded-xl px-4"
                />
                <datalist id="size-options">
                  <option value="Free Size" />
                  <option value="12 Haat" />
                  <option value="5.5 Yards" />
                  <option value="S" />
                  <option value="M" />
                  <option value="L" />
                  <option value="XL" />
                  <option value="XXL" />
                </datalist>
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-pattern"
                  label="Pattern / Style"
                  hint="Weave, print or embroidery style"
                />
                <Input
                  id="prod-pattern"
                  list="pattern-options"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  placeholder="e.g. Solid, Printed, Embroidered"
                  className="h-11 rounded-xl px-4"
                />
                <datalist id="pattern-options">
                  <option value="Solid" />
                  <option value="Printed" />
                  <option value="Embroidered" />
                  <option value="Jamdani Weave" />
                  <option value="Check / Striped" />
                </datalist>
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-occasion"
                  label="Occasion"
                  hint="Recommended wear occasion"
                />
                <Select
                  id="prod-occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="h-11 rounded-xl px-4"
                >
                  <option value="">Select Occasion</option>
                  <option value="Casual">Casual / Daily Wear</option>
                  <option value="Festive">Festive</option>
                  <option value="Eid Collection">Eid Collection</option>
                  <option value="Bridal">Bridal / Wedding</option>
                  <option value="Formal">Formal</option>
                </Select>
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-tags"
                  label="Tags"
                  hint="Comma-separated search tags"
                />
                <Input
                  id="prod-tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g. eid-2026, handloom, bestseller"
                  className="h-11 rounded-xl px-4"
                />
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-status"
                  label="Listing Status"
                  hint="Active products appear in order forms"
                />
                <Select
                  id="prod-status"
                  value={isActive ? "active" : "inactive"}
                  onChange={(e) => setIsActive(e.target.value === "active")}
                  className="h-11 rounded-xl px-4"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </div>
            </div>
          </section>

          {/* Card 3: Pricing & Inventory */}
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-soft text-emerald-ink">
                <Tag className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-ink">Pricing &amp; Inventory</h2>
                <p className="text-xs text-ink-muted">
                  Set sale price, MRP, purchase cost and stock count
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <FormFieldLabel
                  htmlFor="prod-price"
                  label="Sale Price (৳)"
                  required
                  hint="Default selling price in BDT"
                />
                <Input
                  id="prod-price"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={defaultPrice}
                  onChange={(e) => setDefaultPrice(e.target.value)}
                  placeholder="0.00"
                  className="h-11 rounded-xl px-4"
                />
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-compare-price"
                  label="Compare-at / MRP (৳)"
                  hint="Original price before discount"
                />
                <Input
                  id="prod-compare-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="Optional"
                  className="h-11 rounded-xl px-4"
                />
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-cost-price"
                  label="Cost Price (৳)"
                  hint="Internal purchase or production cost"
                />
                <Input
                  id="prod-cost-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  placeholder="Optional"
                  className="h-11 rounded-xl px-4"
                />
              </div>

              <div>
                <FormFieldLabel
                  htmlFor="prod-stock"
                  label="Stock Quantity"
                  hint="Available units in inventory"
                />
                <Input
                  id="prod-stock"
                  type="number"
                  min={0}
                  step={1}
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="0"
                  className="h-11 rounded-xl px-4"
                />
              </div>
            </div>
          </section>

          {/* Card 4: Product Image & Media */}
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-soft text-sky-ink">
                <ImagePlus className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-ink">Product Image &amp; Media</h2>
                <p className="text-xs text-ink-muted">
                  Upload a product image or select an existing uploaded image file
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-6">
                <FormFieldLabel
                  htmlFor="prod-image-upload"
                  label="Upload Image File"
                  hint="Upload PNG, JPG, WEBP, or GIF up to 5 MB"
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dropped = e.dataTransfer.files?.[0] || null;
                    void handleImageUpload(dropped);
                  }}
                  className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line-control bg-surface-tint px-4 py-6 text-center transition hover:border-brand/60"
                >
                  <input
                    ref={fileInputRef}
                    id="prod-image-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => void handleImageUpload(e.target.files?.[0] || null)}
                  />
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                    {uploadingImage ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Upload className="h-5 w-5" />
                    )}
                  </div>
                  <p className="text-xs font-semibold text-ink">
                    {uploadingImage ? "Uploading image..." : "Drag & drop an image here, or browse"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    PNG, JPG, WEBP or GIF (max 5 MB)
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingImage}
                    className="mt-3"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Select Image File
                  </Button>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 md:col-span-6">
                <div>
                  <FormFieldLabel
                    htmlFor="prod-image-select"
                    label="Select Uploaded File"
                    hint="Pick from previously uploaded product images"
                  />
                  <Select
                    id="prod-image-select"
                    value={uploadedFiles.some((f) => f.url === imageUrl) ? imageUrl : ""}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="h-11 rounded-xl px-4"
                  >
                    <option value="">
                      {uploadedFiles.length > 0
                        ? "Choose from uploaded files..."
                        : "No uploaded files yet"}
                    </option>
                    {uploadedFiles.map((file) => (
                      <option key={file.url} value={file.url}>
                        {file.filename}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <FormFieldLabel
                    htmlFor="prod-image-url"
                    label="Or Image URL"
                    hint="Direct image URL if hosted externally"
                  />
                  <Input
                    id="prod-image-url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or /api/uploads/products/..."
                    className="h-11 rounded-xl px-4"
                  />
                </div>

                {imageUrl && (
                  <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-tint p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt="Product preview"
                      className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink">
                        Image attached
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">{imageUrl}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="cursor-pointer rounded-lg p-1.5 text-ink-muted transition hover:bg-danger-soft hover:text-danger-ink"
                      title="Remove image"
                      aria-label="Remove image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-6 py-4 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Layers className="h-4 w-4 text-brand" />
              <span>Product will be available across all order sheets.</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Link href="/products">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                loading={saving}
                leftIcon={<Check className="h-4 w-4" />}
              >
                Create Product
              </Button>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
