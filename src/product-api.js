const DEFAULT_API_BASE_URL = "https://dummyjson.com";

export function getApiBaseUrl() {
  return globalThis.__PRODUCT_API_BASE_URL__ ?? DEFAULT_API_BASE_URL;
}

export function buildProductDetailHref(productId) {
  return `./product.html?id=${encodeURIComponent(productId)}`;
}

export function formatPrice(price, currency = "USD") {
  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice)) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(numericPrice);
}

export function normalizeProduct(rawProduct) {
  if (!rawProduct || typeof rawProduct !== "object") {
    return null;
  }

  const imageCandidates = [
    ...(Array.isArray(rawProduct.images) ? rawProduct.images : []),
    rawProduct.thumbnail,
    rawProduct.image
  ].filter(Boolean);

  const id = rawProduct.id ?? rawProduct.productId ?? rawProduct.slug;
  const title = rawProduct.title ?? rawProduct.name ?? "Untitled product";
  const description =
    rawProduct.description ??
    rawProduct.summary ??
    "No description is available for this product yet.";
  const category = rawProduct.category ?? rawProduct.brand ?? "Catalog item";
  const price = rawProduct.price ?? rawProduct.unitPrice ?? rawProduct.amount;
  const stock = rawProduct.stock ?? rawProduct.inventory ?? null;

  if (id == null) {
    return null;
  }

  return {
    id,
    title,
    description,
    category,
    price,
    stock,
    images: imageCandidates.length ? imageCandidates : ["https://placehold.co/1200x1200?text=No+Image"]
  };
}

export function normalizeProductCollection(payload) {
  if (Array.isArray(payload)) {
    return payload.map(normalizeProduct).filter(Boolean);
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const collection =
    payload.products ??
    payload.items ??
    payload.data ??
    payload.results ??
    [];

  return Array.isArray(collection)
    ? collection.map(normalizeProduct).filter(Boolean)
    : [];
}

export async function fetchProducts() {
  const response = await fetch(`${getApiBaseUrl()}/products`);

  if (!response.ok) {
    throw new Error(`Catalog request failed with status ${response.status}.`);
  }

  const payload = await response.json();
  return normalizeProductCollection(payload);
}

export async function fetchProductById(productId) {
  const response = await fetch(
    `${getApiBaseUrl()}/products/${encodeURIComponent(productId)}`
  );

  if (!response.ok) {
    throw new Error(`Product request failed with status ${response.status}.`);
  }

  const payload = await response.json();
  const product = normalizeProduct(payload);

  if (!product) {
    throw new Error("Product details are unavailable.");
  }

  return product;
}
