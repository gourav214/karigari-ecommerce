"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, X } from "lucide-react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import { useToast } from "@/lib/context/ToastContext";
import type { Category, Product } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";
import ImageUploader from "./ImageUploader";
import TagListInput from "./TagListInput";

const PRICING_MODELS = [
  { value: "fixed", label: "Fixed price — ready to ship" },
  { value: "made_to_order", label: "Made to order — fixed price, needs lead time" },
  { value: "custom_quote", label: "Custom quote — price decided per order" }
] as const;

export default function ProductsTab() {
  const { authedFetch } = useAdminAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  function load() {
    setLoading(true);
    setLoadError(false);
    Promise.all([authedFetch("/api/admin/products"), authedFetch("/api/admin/categories")])
      .then(async ([productsRes, categoriesRes]) => {
        if (!productsRes.ok || !categoriesRes.ok) throw new Error("request failed");
        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();
        setProducts(productsData.products ?? []);
        setCategories(categoriesData.categories ?? []);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function patchProduct(id: string, updates: Partial<Product>) {
    setSavingId(id);
    try {
      const res = await authedFetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const data = await res.json();
        setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error ?? "Could not save that change", "error");
      }
    } catch {
      showToast("Could not reach the server — check your connection", "error");
    }
    setSavingId(null);
  }

  async function createProduct(input: {
    name: string;
    category_id: string | null;
    pricing_model: "fixed" | "made_to_order" | "custom_quote";
    price: number | null;
    delivery_timeline: string;
  }) {
    try {
      const res = await authedFetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, original_price: null, description: "", in_stock: true })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setProducts((prev) => [data.product, ...prev]);
        setCreating(false);
        setExpandedId(data.product.id);
        showToast(`${data.product.name} created — add photos and details below`);
      } else {
        showToast(data.error ?? "Could not create product", "error");
      }
    } catch {
      showToast("Could not reach the server — check your connection", "error");
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={5} />;
  if (loadError) {
    return (
      <EmptyState icon="⚠️" title="Couldn't load products" description="Check your connection and try again.">
        <button type="button" onClick={load} className="btn btn-outline mt-4">Retry</button>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-ink-secondary">
          Create products, edit every field, manage photos and stock — all here now.
        </p>
        <button type="button" onClick={() => setCreating((v) => !v)} className="btn btn-primary shrink-0 px-4 py-2 text-xs">
          <Plus size={14} aria-hidden="true" />
          New Product
        </button>
      </div>

      {creating && (
        <NewProductForm categories={categories} onCreate={createProduct} onCancel={() => setCreating(false)} />
      )}

      {products.length === 0 && !creating ? (
        <EmptyState icon="🧶" title="No products yet" description="Click “New Product” above to add your first one." />
      ) : (
        products.map((product) => {
          const expanded = expandedId === product.id;
          return (
            <div key={product.id} className="border border-border">
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : product.id)}
                className="flex w-full items-center gap-3 p-3 text-left"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-surface-hover">
                  {product.images[0] && (
                    <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{product.name}</p>
                  <p className="text-xs text-ink-secondary">
                    {product.categories?.name} · {formatPrice(product.price)}
                    {!product.in_stock && " · Out of stock"}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-ink-secondary">{expanded ? "Close" : "Edit"}</span>
              </button>

              {expanded && (
                <ProductEditPanel
                  product={product}
                  categories={categories}
                  saving={savingId === product.id}
                  onSave={(updates) => patchProduct(product.id, updates)}
                />
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

function NewProductForm({
  categories,
  onCreate,
  onCancel
}: {
  categories: Category[];
  onCreate: (input: {
    name: string;
    category_id: string | null;
    pricing_model: "fixed" | "made_to_order" | "custom_quote";
    price: number | null;
    delivery_timeline: string;
  }) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [pricingModel, setPricingModel] = useState<"fixed" | "made_to_order" | "custom_quote">("fixed");
  const [price, setPrice] = useState("");
  const [deliveryTimeline, setDeliveryTimeline] = useState("7-10 days");
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!name.trim()) return;
    setSubmitting(true);
    await onCreate({
      name: name.trim(),
      category_id: categoryId || null,
      pricing_model: pricingModel,
      price: pricingModel !== "custom_quote" && price ? Number(price) : null,
      delivery_timeline: deliveryTimeline.trim() || "7-10 days"
    });
    setSubmitting(false);
  }

  return (
    <div className="space-y-4 border border-primary/40 bg-primary-50 p-4 dark:bg-surface-dark">
      <div className="flex items-center justify-between">
        <p className="font-heading text-sm font-semibold text-primary-dark">New product</p>
        <button type="button" onClick={onCancel} aria-label="Cancel" className="text-ink-secondary hover:text-error">
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor="new-name">
          Name
        </label>
        <input id="new-name" value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor="new-category">
            Category
          </label>
          <select id="new-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
            <option value="">No category yet</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor="new-pricing">
            Pricing
          </label>
          <select
            id="new-pricing"
            value={pricingModel}
            onChange={(e) => setPricingModel(e.target.value as typeof pricingModel)}
            className="input"
          >
            {PRICING_MODELS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {pricingModel !== "custom_quote" && (
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor="new-price">
              Price (₹)
            </label>
            <input id="new-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="input" />
          </div>
        )}
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor="new-delivery">
            Delivery timeline
          </label>
          <input
            id="new-delivery"
            value={deliveryTimeline}
            onChange={(e) => setDeliveryTimeline(e.target.value)}
            className="input"
          />
        </div>
      </div>
      <button type="button" onClick={submit} disabled={!name.trim() || submitting} className="btn btn-primary w-full sm:w-auto">
        {submitting ? "Creating…" : "Create product"}
      </button>
      <p className="text-xs text-ink-secondary">
        This creates the product right away with a unique URL slug — add photos, description, and
        the rest below once it&apos;s created.
      </p>
    </div>
  );
}

function ProductEditPanel({
  product,
  categories,
  saving,
  onSave
}: {
  product: Product;
  categories: Category[];
  saving: boolean;
  onSave: (updates: Partial<Product>) => void;
}) {
  return (
    <div className="space-y-5 border-t border-border p-4">
      <div>
        <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-ink-secondary">Photos</label>
        <ImageUploader images={product.images} onChange={(images) => onSave({ images })} />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`name-${product.id}`}>
          Name
        </label>
        <input
          id={`name-${product.id}`}
          defaultValue={product.name}
          onBlur={(e) => {
            const value = e.target.value.trim();
            if (value && value !== product.name) onSave({ name: value });
          }}
          className="input"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`desc-${product.id}`}>
          Description
        </label>
        <textarea
          id={`desc-${product.id}`}
          rows={4}
          defaultValue={product.description ?? ""}
          onBlur={(e) => {
            if (e.target.value !== (product.description ?? "")) onSave({ description: e.target.value });
          }}
          className="input"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`cat-${product.id}`}>
            Category
          </label>
          <select
            id={`cat-${product.id}`}
            defaultValue={product.category_id ?? ""}
            onChange={(e) => onSave({ category_id: e.target.value || null })}
            className="input"
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`pricing-${product.id}`}>
            Pricing model
          </label>
          <select
            id={`pricing-${product.id}`}
            defaultValue={product.pricing_model}
            onChange={(e) => onSave({ pricing_model: e.target.value as Product["pricing_model"] })}
            className="input"
          >
            {PRICING_MODELS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`price-${product.id}`}>
            Price (₹)
          </label>
          <input
            id={`price-${product.id}`}
            type="number"
            defaultValue={product.price ?? ""}
            onBlur={(e) => {
              const value = e.target.value ? Number(e.target.value) : null;
              if (value !== product.price) onSave({ price: value });
            }}
            className="input"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`mrp-${product.id}`}>
            Original price (for a discount badge)
          </label>
          <input
            id={`mrp-${product.id}`}
            type="number"
            defaultValue={product.original_price ?? ""}
            onBlur={(e) => {
              const value = e.target.value ? Number(e.target.value) : null;
              if (value !== product.original_price) onSave({ original_price: value });
            }}
            className="input"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`delivery-${product.id}`}>
          Delivery timeline
        </label>
        <input
          id={`delivery-${product.id}`}
          defaultValue={product.delivery_timeline}
          onBlur={(e) => {
            if (e.target.value.trim() && e.target.value !== product.delivery_timeline) {
              onSave({ delivery_timeline: e.target.value.trim() });
            }
          }}
          className="input"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TagListInput label="Materials" values={product.materials} onChange={(materials) => onSave({ materials })} />
        <TagListInput label="Colors" values={product.colors} onChange={(colors) => onSave({ colors })} />
        <TagListInput label="Sizes" values={product.sizes} onChange={(sizes) => onSave({ sizes })} />
        <TagListInput label="Features" values={product.features} onChange={(features) => onSave({ features })} />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`care-${product.id}`}>
          Care instructions
        </label>
        <textarea
          id={`care-${product.id}`}
          rows={2}
          defaultValue={product.care_instructions ?? ""}
          onBlur={(e) => {
            if (e.target.value !== (product.care_instructions ?? "")) onSave({ care_instructions: e.target.value || null });
          }}
          className="input"
        />
      </div>

      <div className="flex flex-wrap gap-5">
        {(
          [
            ["in_stock", "In stock"],
            ["is_handmade", "Handmade"],
            ["is_customizable", "Customizable"],
            ["is_featured", "Featured on homepage"],
            ["is_bestseller", "Bestseller badge"],
            ["is_new", "New badge"]
          ] as const
        ).map(([field, label]) => (
          <label key={field} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(product[field])}
              disabled={saving}
              onChange={(e) => onSave({ [field]: e.target.checked })}
              className="h-5 w-5"
            />
            {label}
          </label>
        ))}
      </div>
    </div>
  );
}
