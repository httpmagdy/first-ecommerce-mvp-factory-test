import { fetchProductById, formatPrice } from "./product-api.js";
import { setState } from "./ui.js";

const stateEl = document.querySelector("#detail-state");
const detailEl = document.querySelector("#detail-view");
const heroImageEl = document.querySelector("#detail-hero-image");
const thumbnailsEl = document.querySelector("#detail-thumbnails");
const titleEl = document.querySelector("#detail-title");
const categoryEl = document.querySelector("#detail-category");
const descriptionEl = document.querySelector("#detail-description");
const priceEl = document.querySelector("#detail-price");
const stockEl = document.querySelector("#detail-stock");

function getProductIdFromLocation() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function setActiveImage(imageUrl, title) {
  heroImageEl.src = imageUrl;
  heroImageEl.alt = title;

  thumbnailsEl
    .querySelectorAll("button")
    .forEach((button) => button.classList.toggle("is-active", button.dataset.image === imageUrl));
}

function renderThumbnails(product) {
  thumbnailsEl.innerHTML = product.images
    .map(
      (imageUrl, index) => `
        <button
          type="button"
          data-image="${imageUrl}"
          class="${index === 0 ? "is-active" : ""}"
          aria-label="Preview image ${index + 1} for ${product.title}"
        >
          <img src="${imageUrl}" alt="" />
        </button>
      `
    )
    .join("");

  thumbnailsEl.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      setActiveImage(button.dataset.image, product.title);
    });
  });
}

async function initDetail() {
  const productId = getProductIdFromLocation();

  if (!productId) {
    setState(stateEl, {
      title: "Product not found",
      message: "Open a product from the catalog to view its details.",
      tone: "error"
    });
    return;
  }

  setState(stateEl, {
    title: "Loading product",
    message: "Pulling image and price details from the catalog API.",
    loading: true
  });

  try {
    const product = await fetchProductById(productId);

    titleEl.textContent = product.title;
    categoryEl.textContent = product.category;
    descriptionEl.textContent = product.description;
    priceEl.textContent = formatPrice(product.price);
    stockEl.textContent = product.stock ? `${product.stock} in stock` : "Ships soon";

    setActiveImage(product.images[0], product.title);
    renderThumbnails(product);

    document.title = `Northstar Goods | ${product.title}`;
    detailEl.hidden = false;
    stateEl.hidden = true;
  } catch (error) {
    detailEl.hidden = true;
    setState(stateEl, {
      title: "Unable to load product",
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error blocked the product request.",
      tone: "error"
    });
  }
}

await initDetail();
