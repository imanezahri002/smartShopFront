/**
 * Arrondit un montant à 2 décimales
 * @param {number} value - Le nombre à arrondir
 * @returns {number} - Le nombre arrondi
 */
export const roundToTwoDecimals = (value) => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

/**
 * Calcule le sous-total HT d'une commande
 * @param {Array} items - Liste des items [{productId, quantity, unitPrice}]
 * @returns {number} - Sous-total HT
 */
export const calculateSubtotal = (items) => {
  if (!items || !Array.isArray(items)) return 0;
  
  const subtotal = items.reduce((sum, item) => {
    const price = item.unitPrice || item.product?.unitPrice || 0;
    const quantity = item.quantity || 0;
    return sum + (price * quantity);
  }, 0);
  
  return roundToTwoDecimals(subtotal);
};

/**
 * Calcule la remise fidélité basée sur le tier du client
 * @param {number} subtotal - Sous-total HT
 * @param {string} loyaltyTier - Tier de fidélité (BRONZE, SILVER, GOLD, PLATINUM)
 * @returns {number} - Montant de la remise
 */
export const calculateLoyaltyDiscount = (subtotal, loyaltyTier) => {
  const discountRates = {
    BRONZE: 0,
    SILVER: 0.05,    // 5%
    GOLD: 0.10,      // 10%
    PLATINUM: 0.15,  // 15%
  };
  
  const rate = discountRates[loyaltyTier] || 0;
  return roundToTwoDecimals(subtotal * rate);
};

/**
 * Calcule la remise promo
 * @param {number} subtotal - Sous-total HT
 * @param {number} promoPercentage - Pourcentage de remise (0-100)
 * @returns {number} - Montant de la remise
 */
export const calculatePromoDiscount = (subtotal, promoPercentage) => {
  if (!promoPercentage || promoPercentage <= 0) return 0;
  const rate = promoPercentage / 100;
  return roundToTwoDecimals(subtotal * rate);
};

/**
 * Calcule la TVA (20%)
 * @param {number} amountHT - Montant HT après remises
 * @returns {number} - Montant de la TVA
 */
export const calculateTVA = (amountHT) => {
  const TVA_RATE = 0.20; // 20%
  return roundToTwoDecimals(amountHT * TVA_RATE);
};

/**
 * Calcule le total TTC d'une commande
 * @param {number} amountHT - Montant HT après remises
 * @returns {number} - Total TTC
 */
export const calculateTotalTTC = (amountHT) => {
  const tva = calculateTVA(amountHT);
  return roundToTwoDecimals(amountHT + tva);
};

/**
 * Calcule tous les montants d'une commande
 * @param {Object} orderData - {items, loyaltyTier, promoPercentage}
 * @returns {Object} - {subtotal, loyaltyDiscount, promoDiscount, amountHTAfterDiscounts, tva, totalTTC}
 */
export const calculateOrderTotals = (orderData) => {
  const { items, loyaltyTier, promoPercentage } = orderData;
  
  // 1. Sous-total HT
  const subtotal = calculateSubtotal(items);
  
  // 2. Remise fidélité
  const loyaltyDiscount = calculateLoyaltyDiscount(subtotal, loyaltyTier);
  
  // 3. Remise promo (appliquée sur le subtotal après remise fidélité)
  const afterLoyaltyDiscount = subtotal - loyaltyDiscount;
  const promoDiscount = calculatePromoDiscount(afterLoyaltyDiscount, promoPercentage);
  
  // 4. Montant HT après toutes les remises
  const amountHTAfterDiscounts = roundToTwoDecimals(afterLoyaltyDiscount - promoDiscount);
  
  // 5. TVA (20%)
  const tva = calculateTVA(amountHTAfterDiscounts);
  
  // 6. Total TTC
  const totalTTC = roundToTwoDecimals(amountHTAfterDiscounts + tva);
  
  return {
    subtotal,
    loyaltyDiscount,
    promoDiscount,
    amountHTAfterDiscounts,
    tva,
    totalTTC,
  };
};

/**
 * Formate un montant en DH avec 2 décimales
 * @param {number} amount - Le montant à formater
 * @returns {string} - Montant formaté (ex: "1 234,56 DH")
 */
export const formatCurrency = (amount) => {
  if (typeof amount !== 'number') return '0,00 DH';
  return amount.toLocaleString('fr-MA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' DH';
};
