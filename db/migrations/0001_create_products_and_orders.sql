BEGIN;

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    sku TEXT NOT NULL,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price_amount NUMERIC(12, 2) NOT NULL,
    currency_code VARCHAR(3) NOT NULL DEFAULT 'USD',
    inventory_quantity INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT products_price_amount_non_negative CHECK (price_amount >= 0),
    CONSTRAINT products_inventory_quantity_non_negative CHECK (inventory_quantity >= 0),
    CONSTRAINT products_currency_code_format CHECK (
        char_length(currency_code) = 3
        AND currency_code = upper(currency_code)
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS products_sku_uidx ON products (sku);
CREATE UNIQUE INDEX IF NOT EXISTS products_slug_uidx ON products (slug);
CREATE INDEX IF NOT EXISTS products_active_idx ON products (is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS products_created_at_idx ON products (created_at DESC);

CREATE TABLE IF NOT EXISTS product_images (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    alt_text TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT product_images_sort_order_non_negative CHECK (sort_order >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS product_images_product_sort_order_uidx
    ON product_images (product_id, sort_order);
CREATE UNIQUE INDEX IF NOT EXISTS product_images_product_url_uidx
    ON product_images (product_id, image_url);
CREATE UNIQUE INDEX IF NOT EXISTS product_images_primary_uidx
    ON product_images (product_id) WHERE is_primary = TRUE;
CREATE INDEX IF NOT EXISTS product_images_product_id_idx ON product_images (product_id);

CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    order_number TEXT NOT NULL,
    customer_full_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    currency_code VARCHAR(3) NOT NULL DEFAULT 'USD',
    subtotal_amount NUMERIC(12, 2) NOT NULL,
    shipping_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(12, 2) NOT NULL,
    manual_payment_state TEXT NOT NULL DEFAULT 'not_submitted',
    manual_payment_reference TEXT,
    manual_payment_notes TEXT,
    placed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT orders_status_allowed CHECK (
        status IN ('pending', 'confirmed', 'paid', 'fulfilled', 'cancelled')
    ),
    CONSTRAINT orders_manual_payment_state_allowed CHECK (
        manual_payment_state IN (
            'not_submitted',
            'submitted',
            'under_review',
            'approved',
            'rejected'
        )
    ),
    CONSTRAINT orders_subtotal_amount_non_negative CHECK (subtotal_amount >= 0),
    CONSTRAINT orders_shipping_amount_non_negative CHECK (shipping_amount >= 0),
    CONSTRAINT orders_tax_amount_non_negative CHECK (tax_amount >= 0),
    CONSTRAINT orders_total_amount_non_negative CHECK (total_amount >= 0),
    CONSTRAINT orders_currency_code_format CHECK (
        char_length(currency_code) = 3
        AND currency_code = upper(currency_code)
    ),
    CONSTRAINT orders_total_amount_consistent CHECK (
        total_amount = subtotal_amount + shipping_amount + tax_amount
    ),
    CONSTRAINT orders_paid_at_requires_approved_payment CHECK (
        paid_at IS NULL OR manual_payment_state = 'approved'
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS orders_order_number_uidx ON orders (order_number);
CREATE INDEX IF NOT EXISTS orders_customer_email_idx ON orders (customer_email);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);
CREATE INDEX IF NOT EXISTS orders_manual_payment_state_idx ON orders (manual_payment_state);
CREATE INDEX IF NOT EXISTS orders_placed_at_idx ON orders (placed_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products (id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    product_sku TEXT,
    unit_price_amount NUMERIC(12, 2) NOT NULL,
    quantity INTEGER NOT NULL,
    line_total_amount NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT order_items_unit_price_amount_non_negative CHECK (unit_price_amount >= 0),
    CONSTRAINT order_items_quantity_positive CHECK (quantity > 0),
    CONSTRAINT order_items_line_total_amount_non_negative CHECK (line_total_amount >= 0),
    CONSTRAINT order_items_line_total_consistent CHECK (
        line_total_amount = unit_price_amount * quantity
    )
);

CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items (order_id);
CREATE INDEX IF NOT EXISTS order_items_product_id_idx ON order_items (product_id);
CREATE UNIQUE INDEX IF NOT EXISTS order_items_order_product_uidx
    ON order_items (order_id, product_id);

COMMIT;
