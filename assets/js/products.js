/* Maison Chevron catalogue: single source of truth for shop, home rail and bag */
const U = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

window.CHEVRON_PRODUCTS = [
  // Clothes
  { id: 'c1', cat: 'clothes', sub: 'Outerwear', name: 'Noir Leather Biker', price: 1450, img: U('1551028719-00167b16eac5'), tag: 'Nouveau' },
  { id: 'c2', cat: 'clothes', sub: 'Essentials', name: 'Supima Tee — Ivoire', price: 145, img: U('1521572163474-6864f9cf17ab') },
  { id: 'c3', cat: 'clothes', sub: 'Knitwear', name: 'Cashmere Hooded Knit', price: 890, img: U('1556821840-3a63f95609a7') },
  { id: 'c4', cat: 'clothes', sub: 'Outerwear', name: 'Silk Bomber — Terracotta', price: 1180, img: U('1591047139829-d91aecb6caea'), tag: 'Iconic' },
  { id: 'c5', cat: 'clothes', sub: 'Essentials', name: 'Atelier Graphic Tee', price: 220, img: U('1503342217505-b0a15ec3261c') },
  { id: 'c6', cat: 'clothes', sub: 'Tailoring', name: 'Satin Jogger — Rose', price: 640, img: U('1594633312681-425c7b97ccd1') },
  { id: 'c7', cat: 'clothes', sub: 'Tailoring', name: 'Linen Shirting Edit', price: 380, img: U('1490481651871-ab68de25d43d') },
  { id: 'c8', cat: 'clothes', sub: 'Knitwear', name: 'Hand-Knit Fringe Poncho', price: 720, img: U('1434389677669-e08b4cac3105'), tag: 'Nouveau' },
  // Footwear
  { id: 'f1', cat: 'footwear', sub: 'Heels', name: 'Stiletto 105 — Noir', price: 890, img: U('1596703263926-eb0762ee17e4'), tag: 'Iconic' },
  { id: 'f2', cat: 'footwear', sub: 'Heels', name: 'Pointed Pump — Ivoire', price: 820, img: U('1535043934128-cf0b28d52f95') },
  { id: 'f3', cat: 'footwear', sub: 'Men', name: 'Double Monk — Cognac', price: 960, img: U('1533867617858-e7b97e060509'), tag: 'Nouveau' },
  { id: 'f4', cat: 'footwear', sub: 'Boots', name: 'Chelsea Ankle Boot', price: 1050, img: U('1531310197839-ccf54634509e') },
  { id: 'f5', cat: 'footwear', sub: 'Men', name: 'Suede Brogue — Sauge', price: 780, img: U('1560343090-f0409e92791a') },
  { id: 'f6', cat: 'footwear', sub: 'Boots', name: 'Lace-Up Field Boot', price: 990, img: U('1608256246200-53e635b5b65f') },
  { id: 'f7', cat: 'footwear', sub: 'Heels', name: 'Platform Sandal — Bordeaux', price: 740, img: U('1562273138-f46be4ebdf33') },
  { id: 'f8', cat: 'footwear', sub: 'Men', name: 'Court Sneaker — Sable', price: 590, img: U('1603808033192-082d6919d3e1') },
  // Lifestyle
  { id: 'l1', cat: 'lifestyle', sub: 'Fragrance', name: 'Eau de Parfum — Or Liquide', price: 320, img: U('1622618991746-fe6004db3a47'), tag: 'Signature' },
  { id: 'l2', cat: 'lifestyle', sub: 'Fragrance', name: 'Ambre Nuit — Extrait', price: 360, img: U('1588405748880-12d1d2a59f75') },
  { id: 'l3', cat: 'lifestyle', sub: 'Fragrance', name: 'Huile Précieuse', price: 190, img: U('1617897903246-719242758050') },
  { id: 'l4', cat: 'lifestyle', sub: 'Maison', name: 'Velours Sofa — Olive', price: 6400, img: U('1555041469-a586c61ea9bc'), tag: 'Nouveau' },
  { id: 'l5', cat: 'lifestyle', sub: 'Maison', name: 'Lampe d’Atelier', price: 540, img: U('1507473885765-e6ed057f782c') },
  { id: 'l6', cat: 'lifestyle', sub: 'Accessories', name: 'Monolith Watch — Craie', price: 2100, img: U('1523275335684-37898b6baf30') },
  { id: 'l7', cat: 'lifestyle', sub: 'Accessories', name: 'Acetate Sunglasses', price: 420, img: U('1572635196237-14b3f281503f') },
  { id: 'l8', cat: 'lifestyle', sub: 'Maison', name: 'Salon Lounge Chair', price: 2800, img: U('1524758631624-e2822e304c36') },
];

window.CHEVRON_IMG = U;
