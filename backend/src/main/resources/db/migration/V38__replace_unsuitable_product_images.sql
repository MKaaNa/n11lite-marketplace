-- Links that no longer load, photos that do not show the product, and visible third-party brands.
DELETE FROM product_images
WHERE product_id = (SELECT id FROM products WHERE slug = 'desk-organizer-wooden')
  AND display_order > 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1644463589256-02679b9c0767?auto=format&fit=crop&w=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'desk-organizer-wooden')
  AND display_order = 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1672309558498-cfcc89afff25?auto=format&fit=crop&w=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'refactoring-essentials')
  AND display_order = 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1615486364462-ef6363adbc18?auto=format&fit=fill&fill=solid&fill-color=ffffff&w=1200&h=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'daily-socks-5-pack')
  AND display_order = 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?auto=format&fit=crop&w=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'noise-cancelling-bluetooth-headphones')
  AND display_order = 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1577538926210-fc6cc624fde2?auto=format&fit=crop&w=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'portable-ssd-1tb')
  AND display_order = 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1766727923650-951353d8255f?auto=format&fit=crop&w=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'bath-towel-set')
  AND display_order = 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'canvas-shoulder-bag')
  AND display_order = 1;

UPDATE product_images
SET image_url = 'https://images.unsplash.com/photo-1611308725032-74f0a551d018?auto=format&fit=crop&w=1200&q=80'
WHERE product_id = (SELECT id FROM products WHERE slug = 'water-resistant-windbreaker')
  AND display_order = 1;
