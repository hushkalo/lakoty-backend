/**
 * Знижка товару зберігається у відсотках (`discount`), бо їх читає вітрина.
 * Якщо знижку задано в гривнях (`discountAmount`), відсоток обчислюється з неї
 * без округлення, щоб ціна зі знижкою на вітрині й у замовленні збігалася до гривні:
 * Math.round(price - price * discount / 100) === price - discountAmount.
 */
export function discountPercentFromAmount(
  price: number,
  discountAmount: number,
): number {
  if (!price || discountAmount <= 0) return 0;
  return (discountAmount / price) * 100;
}

/** Ціна одиниці товару зі знижкою, як її рахують вітрина й Monobank. */
export function discountedUnitPrice(price: number, discount: number): number {
  return Math.round(price - (price * discount) / 100);
}

/** Знижка на одиницю товару в гривнях, що відповідає discountedUnitPrice. */
export function unitDiscountAmount(price: number, discount: number): number {
  return price - discountedUnitPrice(price, discount);
}
