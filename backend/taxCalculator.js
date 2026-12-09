const Decimal = require('decimal.js');

// 1. Put the rules in a config object so they are easy to change
const TAX_CONFIG = {
  nssfRate: new Decimal(0.06),
  nssfCap: new Decimal(4320),
  shifRate: new Decimal(0.0275),
  shifMin: new Decimal(300),
  housingLevyRate: new Decimal(0.015),
  personalRelief: new Decimal(2400),
  bands: [
    { limit: new Decimal(24000), rate: new Decimal(0.10) },
    { limit: new Decimal(8333), rate: new Decimal(0.25) },
    { limit: new Decimal(467667), rate: new Decimal(0.30) },
    { limit: new Decimal(300000), rate: new Decimal(0.325) },
    { limit: new Decimal(Infinity), rate: new Decimal(0.35) },
  ]
};

function calculatePAYE(grossSalaryInput) {
  // Convert input to Decimal to prevent floating point errors
  let gross = new Decimal(grossSalaryInput);

  if (gross.isNegative() || gross.isNaN()) {
    throw new Error("Invalid gross salary");
  }

  // 2. Calculate Deductions
  // NSSF: 6% capped at 4320
  let nssf = Decimal.min(gross.times(TAX_CONFIG.nssfRate), TAX_CONFIG.nssfCap);
  
  // SHIF: 2.75% minimum 300
  let shif = Decimal.max(gross.times(TAX_CONFIG.shifRate), TAX_CONFIG.shifMin);
  
  // Housing Levy: 1.5%
  let housingLevy = gross.times(TAX_CONFIG.housingLevyRate);

  // Round deductions to 2 decimal places (half up)
  nssf = nssf.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  shif = shif.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  housingLevy = housingLevy.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  // 3. Calculate Taxable Pay (Never below 0)
  let taxablePay = gross.minus(nssf).minus(shif).minus(housingLevy);
  if (taxablePay.isNegative()) {
    taxablePay = new Decimal(0);
  }

  // 4. Calculate Tax Before Relief (using the bands)
  let taxBeforeRelief = new Decimal(0);
  let remainingTaxable = taxablePay;

  for (let band of TAX_CONFIG.bands) {
    if (remainingTaxable.lte(0)) break; // Stop if no taxable pay left

    let amountInBand = Decimal.min(remainingTaxable, band.limit);
    let taxForBand = amountInBand.times(band.rate);
    
    taxBeforeRelief = taxBeforeRelief.plus(taxForBand);
    remainingTaxable = remainingTaxable.minus(amountInBand);
  }

  // Round tax before relief to 2 decimal places
  taxBeforeRelief = taxBeforeRelief.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  // 5. Calculate PAYE (Tax minus Personal Relief, cannot go below 0)
  let paye = taxBeforeRelief.minus(TAX_CONFIG.personalRelief);
  if (paye.isNegative()) {
    paye = new Decimal(0);
  }
  paye = paye.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  // Return all values as numbers for the API to use later
  return {
    gross: gross.toNumber(),
    nssf: nssf.toNumber(),
    shif: shif.toNumber(),
    housingLevy: housingLevy.toNumber(),
    taxablePay: taxablePay.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
    taxBeforeRelief: taxBeforeRelief.toNumber(),
    paye: paye.toNumber(),
  };
}

module.exports = { calculatePAYE };