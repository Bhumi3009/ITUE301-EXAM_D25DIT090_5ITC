// charge = 50 + 20 x weightKg ; x1.5 for express ; rounded to nearest rupee
export function calculateCharge(weightKg, serviceType) {
  let charge = 50 + 20 * weightKg;
  if (serviceType === 'express') charge *= 1.5;
  return Math.round(charge);
}
