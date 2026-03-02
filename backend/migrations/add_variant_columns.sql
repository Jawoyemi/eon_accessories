-- Migration script to add variant support
-- Run this in your PostgreSQL database

-- Add variant_id column to cart_items table
ALTER TABLE cart_items 
ADD COLUMN variant_id INTEGER NULL;

-- Add foreign key constraint
ALTER TABLE cart_items 
ADD CONSTRAINT fk_cart_items_variant_id 
FOREIGN KEY (variant_id) REFERENCES product_variants(id);

-- Add variant_id column to order_items table
ALTER TABLE order_items 
ADD COLUMN variant_id INTEGER NULL;

-- Add foreign key constraint
ALTER TABLE order_items 
ADD CONSTRAINT fk_order_items_variant_id 
FOREIGN KEY (variant_id) REFERENCES product_variants(id);

-- Verify the changes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'cart_items' AND column_name = 'variant_id';

SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'order_items' AND column_name = 'variant_id';
