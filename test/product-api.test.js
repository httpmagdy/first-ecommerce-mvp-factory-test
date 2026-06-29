import test from "node:test";
import assert from "node:assert/strict";

import {
  buildProductDetailHref,
  formatPrice,
  normalizeProduct,
  normalizeProductCollection
} from "../src/product-api.js";

test("normalizeProductCollection supports nested products payloads", () => {
  const products = normalizeProductCollection({
    products: [
      {
        id: 7,
        title: "Trail Lamp",
        price: 32,
        images: ["https://example.com/lamp.png"],
        category: "Lighting"
      }
    ]
  });

  assert.equal(products.length, 1);
  assert.equal(products[0].id, 7);
  assert.equal(products[0].title, "Trail Lamp");
  assert.equal(products[0].images[0], "https://example.com/lamp.png");
});

test("normalizeProduct maps alternate backend field names", () => {
  const product = normalizeProduct({
    productId: "sku-12",
    name: "Canvas Tote",
    amount: "14.5",
    summary: "Roomy and washable.",
    image: "https://example.com/tote.png",
    brand: "Carry Goods",
    inventory: 4
  });

  assert.deepEqual(product, {
    id: "sku-12",
    title: "Canvas Tote",
    description: "Roomy and washable.",
    category: "Carry Goods",
    price: "14.5",
    stock: 4,
    images: ["https://example.com/tote.png"]
  });
});

test("normalizeProduct returns null when an identifier is missing", () => {
  assert.equal(
    normalizeProduct({
      title: "No Id",
      price: 10
    }),
    null
  );
});

test("formatPrice and detail links return customer-facing values", () => {
  assert.equal(formatPrice(18.4), "$18.40");
  assert.equal(formatPrice("oops"), "Price unavailable");
  assert.equal(buildProductDetailHref("summer set"), "./product.html?id=summer%20set");
});
