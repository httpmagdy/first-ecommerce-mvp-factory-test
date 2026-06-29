import {
  buildProductDetailHref,
  fetchProducts,
  formatPrice
} from "./product-api.js";
import { setState } from "./ui.js";

const stateEl = document.querySelector("#catalog-state");
const gridEl = document.querySelector("#catalog-grid");
const summaryEl = document.querySelector("#catalog-summary");

function renderProductCard(product) {
  return `
    <a class="product-card" href="${buildProductDetailHref(product.id)}" aria-label="View ${product.title}">
      <div class="product-card__media">
        <img src="${product.images[0]}" alt="${product.title}" loading="lazy" />
      </div>
      <div class="product-card__body">
        <div class="product-card__meta">
          <span class="product-card__category">${product.category}</span>
          <span class="product-card__price">${formatPrice(product.price)}</span>
        </div>
        <div>
          <h3>${product.title}</h3>
          <p class="product-card__description">${product.description}</p>
        </div>
        <div class="product-card__footer">
          <span class="pill">${product.stock ? `${product.stock} in stock` : "Ships soon"}</span>
          <span class="product-card__cta">View detail</span>
        </div>
      </div>
    </a>
  `;
}

async function initCatalog() {
  setState(stateEl, {
    title: "Loading catalog",
    message: "Fetching the latest product collection.",
    loading: true
  });

  try {
    const products = await fetchProducts();

    if (!products.length) {
      summaryEl.textContent = "0 products";
      gridEl.hidden = true;
      setState(stateEl, {
        title: "No products available",
        message: "The catalog API returned an empty collection."
      });
      return;
    }

    summaryEl.textContent = `${products.length} curated products`;
    gridEl.innerHTML = products.map(renderProductCard).join("");
    gridEl.hidden = false;
    stateEl.hidden = true;
  } catch (error) {
    summaryEl.textContent = "Unable to load";
    gridEl.hidden = true;
    setState(stateEl, {
      title: "Catalog unavailable",
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error blocked the catalog request.",
      tone: "error"
    });
  }
}

await initCatalog();
