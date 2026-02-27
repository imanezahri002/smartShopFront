/**
 * Valide le format d'un code promo (PROMO-XXXX)
 * @param {string} code - Le code promo à valider
 * @returns {boolean} - True si le format est valide
 */
export const validatePromoCode = (code) => {
  if (!code ||typeof code !== 'string') return false;
  const promoRegex = /^PROMO-[A-Z0-9]{4}$/;
  return promoRegex.test(code);
};

/**
 * Valide un email
 * @param {string} email - L'email à valider
 * @returns {boolean} - True si l'email est valide
 */
export const validateEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valide le stock disponible
 * @param {number} requested - Quantité demandée
 * @param {number} available - Quantité disponible
 * @returns {boolean} - True si le stock est suffisant
 */
export const validateStock = (requested, available) => {
  return requested > 0 && requested <= available;
};

/**
 * Valide un montant de paiement en espèces (max 20 000 DH)
 * @param {number} amount - Montant en espèces
 * @returns {boolean} - True si le montant est valide
 */
export const validateCashPayment = (amount) => {
  return amount > 0 && amount <= 20000;
};

/**
 * Valide qu'un montant ne dépasse pas le reste à payer
 * @param {number} paymentAmount - Montant du paiement
 * @param {number} remainingAmount - Montant restant dû
 * @returns {boolean} - True si le montant est valide
 */
export const validatePaymentAmount = (paymentAmount, remainingAmount) => {
  return paymentAmount > 0 && paymentAmount <= remainingAmount;
};
