-- sql4.sql: Seed data — 3 shipping records + 2 sample claims
-- Run this FOURTH (after all tables are created)

-- Shipping Record 1: Complete delivery
INSERT INTO shipping_records (order_id, retailer_name, items_shipped, items_delivered, delivery_date, carrier, tracking_number, proof_of_delivery_url)
VALUES (
  'ORD-1001',
  'Walmart',
  '[{"sku": "SKU-A100", "name": "Organic Granola Bars (24pk)", "quantity": 500}, {"sku": "SKU-A101", "name": "Almond Milk (12pk)", "quantity": 300}]'::jsonb,
  '[{"sku": "SKU-A100", "name": "Organic Granola Bars (24pk)", "quantity": 500}, {"sku": "SKU-A101", "name": "Almond Milk (12pk)", "quantity": 300}]'::jsonb,
  '2026-03-10T14:30:00Z',
  'FedEx',
  'FX-7829301845',
  'https://fedex.com/pod/FX-7829301845'
);

-- Shipping Record 2: Partial delivery (only 450 of 500 items delivered)
INSERT INTO shipping_records (order_id, retailer_name, items_shipped, items_delivered, delivery_date, carrier, tracking_number, proof_of_delivery_url)
VALUES (
  'ORD-1002',
  'Target',
  '[{"sku": "SKU-B200", "name": "Protein Powder (5lb)", "quantity": 500}, {"sku": "SKU-B201", "name": "Energy Drinks (24pk)", "quantity": 200}]'::jsonb,
  '[{"sku": "SKU-B200", "name": "Protein Powder (5lb)", "quantity": 450}, {"sku": "SKU-B201", "name": "Energy Drinks (24pk)", "quantity": 200}]'::jsonb,
  '2026-03-12T09:15:00Z',
  'UPS',
  'UPS-4820193756',
  'https://ups.com/pod/UPS-4820193756'
);

-- Shipping Record 3: Complete delivery
INSERT INTO shipping_records (order_id, retailer_name, items_shipped, items_delivered, delivery_date, carrier, tracking_number, proof_of_delivery_url)
VALUES (
  'ORD-1003',
  'Costco',
  '[{"sku": "SKU-C300", "name": "Vitamin D Supplements (60ct)", "quantity": 1000}, {"sku": "SKU-C301", "name": "Fish Oil Capsules (120ct)", "quantity": 800}]'::jsonb,
  '[{"sku": "SKU-C300", "name": "Vitamin D Supplements (60ct)", "quantity": 1000}, {"sku": "SKU-C301", "name": "Fish Oil Capsules (120ct)", "quantity": 800}]'::jsonb,
  '2026-03-14T16:45:00Z',
  'FedEx',
  'FX-9102384756',
  'https://fedex.com/pod/FX-9102384756'
);

-- Sample Claim 1: Invalid claim (all items were delivered for ORD-1001)
INSERT INTO claims (retailer_name, order_id, claim_amount, reason, status, raw_claim_text)
VALUES (
  'Walmart',
  'ORD-1001',
  12500.00,
  'Shortage',
  'Pending',
  'Retailer: Walmart\nOrder ID: ORD-1001\nClaim Amount: $12,500.00\nReason: Shortage — 50 units of Organic Granola Bars (SKU-A100) were not received.\nDate Filed: March 15, 2026'
);

-- Sample Claim 2: Potentially valid claim (ORD-1002 had a real shortage)
INSERT INTO claims (retailer_name, order_id, claim_amount, reason, status, raw_claim_text)
VALUES (
  'Target',
  'ORD-1002',
  8750.00,
  'Shortage',
  'Pending',
  'Retailer: Target\nOrder ID: ORD-1002\nClaim Amount: $8,750.00\nReason: Shortage — 50 units of Protein Powder (SKU-B200) were not delivered.\nDate Filed: March 16, 2026'
);
