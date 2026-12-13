(function () {
  "use strict";
  var categoryIds = {
    "Omani Jalabiyas": "jalabiyas",
    "Maghrebi Dresses": "maghrebi",
    "Embroidered Shawls": "shawls",
    "Traditional Bukhoor": "bukhoor",
    "Special Occasion Wear": "occasion"
  };
  var legacyIds = {
    "NOON-JAL-SAF-001": "safa-jalabiya",
    "NOON-OCC-AMI-001": "amira-kaftan",
    "NOON-SHW-LAY-001": "layla-shawl",
    "NOON-BUK-NOR-001": "noor-bukhoor",
    "NOON-MAG-YAS-001": "yasmin-dress",
    "NOON-JAL-MAR-001": "mariam-jalabiya",
    "NOON-SHW-AMI-001": "amira-shawl",
    "NOON-OCC-HAN-001": "hana-kaftan"
  };
  var newerDressDescriptions = [
    {
      match: /azure|blue.*embroider|embroider.*blue/,
      text: "An azure-blue jalabiya with embroidered detail across the front and sleeves. The cool blue ground sets off the warm decorative motifs, giving the design a distinctive, polished look. Choose from the listed colors and sizes above, and style it simply for visits, celebrations, or special occasions."
    },
    {
      match: /blue.*pleat|pleat.*blue/,
      text: "A blue pleated dress with a fluid, full-length shape. Fine pleats create movement through the skirt and give this piece an elegant silhouette for daytime plans or evening occasions. Pair it with understated accessories and select your preferred size above."
    },
    {
      match: /floral/,
      text: "A floral dress with an expressive all-over print and a graceful, full-length silhouette. The pattern brings color and character to the look, making it easy to style for gatherings, outings, and special occasions. Choose from the listed color and size options above."
    },
    {
      match: /red.*kaftan|kaftan.*red/,
      text: "A striking red kaftan with ornate embroidery that brings rich color and decorative detail together. Its flowing shape makes a statement at celebrations and evening gatherings. Keep accessories simple so the embroidery remains the focus, and select your size above."
    }
  ];

  window.NOON_PRODUCTS = [];
  window.NOON_PRODUCTS_LOADED = false;
  var fallbackDresses = [
    { id: "azure-embroidered-jalabiya", legacyId: "NOON-REEL-001", name: "Azure Embroidered Jalabiya", category: "Omani Jalabiyas", categoryId: "jalabiyas", price: 96, image: "assets/reel-01-clean.jpg", detailImage: "assets/reel-01-clean.jpg", images: ["assets/reel-01-clean.jpg"], alt: "Azure embroidered jalabiya", badge: "Instagram", description: "A jewel-toned jalabiya featuring intricate embroidery and a flowing, relaxed outline. Its rich color and heritage-inspired detailing make it a standout choice for celebrations and special gatherings. Keep accessories simple to let the embroidery take focus.", colors: ["Azure", "Sand"], sizes: ["S", "M", "L", "XL"], stock: 20, SKU: "NOON-REEL-001" },
    { id: "amethyst-floral-jalabiya", legacyId: "NOON-REEL-002", name: "Amethyst Floral Jalabiya", category: "Omani Jalabiyas", categoryId: "jalabiyas", price: 98, image: "assets/reel-02-clean.jpg", detailImage: "assets/reel-02-clean.jpg", images: ["assets/reel-02-clean.jpg"], alt: "Amethyst floral jalabiya", badge: "Instagram", description: "An ivory jalabiya with amethyst floral embroidery and a richly decorated neckline. Coordinated motifs carry the detail across the garment, giving this piece a considered look for festive visits and evening occasions. Style it with understated accessories to complement the embroidery.", colors: ["Ivory", "Amethyst"], sizes: ["S", "M", "L", "XL"], stock: 20, SKU: "NOON-REEL-002" },
    { id: "rose-ikat-kaftan", legacyId: "NOON-REEL-003", name: "Rose Ikat Kaftan", category: "Special Occasion Wear", categoryId: "occasion", price: 104, image: "assets/reel-03-clean.jpg", detailImage: "assets/reel-03-clean.jpg", images: ["assets/reel-03-clean.jpg"], alt: "Rose ikat statement kaftan", badge: "Instagram", description: "A vivid rose and sapphire kaftan with bold geometric, woven-inspired detailing. The patterned front creates a striking focal point while the long silhouette keeps the overall look graceful. Made for celebrations and occasions when you want color to lead your outfit.", colors: ["Rose", "Sapphire"], sizes: ["S", "M", "L", "XL"], stock: 20, SKU: "NOON-REEL-003" },
    { id: "turquoise-artisan-dress", legacyId: "NOON-REEL-004", name: "Turquoise Artisan Dress", category: "Special Occasion Wear", categoryId: "occasion", price: 108, image: "assets/reel-04-clean.jpg", detailImage: "assets/reel-04-clean.jpg", images: ["assets/reel-04-clean.jpg"], alt: "Turquoise artisan embroidered dress", badge: "Instagram", description: "Turquoise occasionwear accented with coral and gold embroidered motifs. The contrasting details bring depth and color to the design, creating an expressive look for celebrations and special events. Pair with simple jewelry to keep attention on the embroidery.", colors: ["Turquoise", "Coral"], sizes: ["S", "M", "L", "XL"], stock: 20, SKU: "NOON-REEL-004" },
    { id: "pearl-floral-dress", legacyId: "NOON-REEL-005", name: "Pearl Floral Dress", category: "Omani Jalabiyas", categoryId: "jalabiyas", price: 94, image: "assets/reel-05-clean.jpg", detailImage: "assets/reel-05-clean.jpg", images: ["assets/reel-05-clean.jpg"], alt: "Pearl floral embroidered dress", badge: "Instagram", description: "A pearl-toned dress decorated with colorful floral embroidery. The soft base lets the multicolored motifs stand out, while the relaxed outline gives the look an easy, graceful feel. Wear it for daytime gatherings or dress it up for an occasion with your favorite accessories.", colors: ["Pearl", "Floral"], sizes: ["S", "M", "L", "XL"], stock: 20, SKU: "NOON-REEL-005" },
    { id: "rose-crystal-kaftan", legacyId: "NOON-REEL-006", name: "Rose Crystal Kaftan", category: "Special Occasion Wear", categoryId: "occasion", price: 112, image: "assets/reel-06-clean.jpg", detailImage: "assets/reel-06-clean.jpg", images: ["assets/reel-06-clean.jpg"], alt: "Rose crystal occasion kaftan", badge: "Instagram", description: "A luminous rose kaftan with crystal-work accents and a fringe-style neckline finish. Light-catching details give this occasion piece a polished feel, while the long kaftan shape keeps the look fluid. A fitting choice for evening celebrations and formal gatherings.", colors: ["Rose", "Gold"], sizes: ["S", "M", "L", "XL"], stock: 20, SKU: "NOON-REEL-006" },
    { id: "garden-smocked-jalabiya", legacyId: "NOON-REEL-007", name: "Garden Smocked Jalabiya", category: "Maghrebi Dresses", categoryId: "maghrebi", price: 102, image: "assets/reel-07-clean.jpg", detailImage: "assets/reel-07-clean.jpg", images: ["assets/reel-07-clean.jpg"], alt: "Garden floral smocked jalabiya", badge: "Instagram", description: "A colorful garden-print jalabiya with embroidered smocking and delicate beaded detail. Its lively floral pattern gives the piece a cheerful character, balanced by a relaxed, flowing shape. Style it simply for daytime visits or add accessories for a festive gathering.", colors: ["Garden Multi", "Rose"], sizes: ["S", "M", "L", "XL"], stock: 20, SKU: "NOON-REEL-007" }
  ];

  window.NOONProductsReady = window.NOONAPI.request("/products?limit=100").then(function (response) {
    var products = response.products.filter(function (product) {
      return /^(?:NOON-NEW|NOON-REEL)-\d{3}$/.test(product.SKU);
    }).map(function (product) {
      var fallback = fallbackDresses.find(function (item) { return item.SKU === product.SKU; });
      var detailedDescription = newerDressDescriptions.find(function (item) {
        return item.match.test(product.name.toLowerCase());
      });
      var selectedDressImage = fallback && fallback.image;
      return {
        id: product._id,
        legacyId: legacyIds[product.SKU] || "",
        name: product.name,
        category: product.category,
        categoryId: categoryIds[product.category] || "other",
        price: product.price,
        image: selectedDressImage || window.NOONAPI.assetUrl(product.images && product.images[0]),
        detailImage: selectedDressImage || window.NOONAPI.assetUrl(product.images && product.images[1] || product.images && product.images[0]),
        images: selectedDressImage ? [selectedDressImage] : (product.images || []).map(window.NOONAPI.assetUrl),
        alt: product.name,
        badge: product.stock === 0 ? "Sold out" : "",
        description: fallback ? fallback.description : detailedDescription ? detailedDescription.text : product.description,
        colors: product.colours || [],
        sizes: product.sizes || [],
        stock: product.stock,
        SKU: product.SKU
      };
    });
    var missingDresses = fallbackDresses.filter(function (fallback) {
      return !products.some(function (product) { return product.SKU === fallback.SKU; });
    });
    products = missingDresses.concat(products);
    window.NOON_PRODUCTS = products;
    window.NOON_PRODUCTS_LOADED = true;
    return window.NOON_PRODUCTS;
  }).catch(function () {
    window.NOON_PRODUCTS = fallbackDresses;
    window.NOON_PRODUCTS_LOADED = true;
    return window.NOON_PRODUCTS;
  });
}());
