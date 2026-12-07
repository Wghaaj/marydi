const EVRI_STANDARD_RATES = [
  { maxGrams: 1000, price: 3.29 },
  { maxGrams: 2000, price: 4.79 },
  { maxGrams: 5000, price: 6.59 },
  { maxGrams: 10000, price: 6.68 },
  { maxGrams: 15000, price: 10.28 },
];

const REMOTE_SURCHARGE = 2.99;

function getPackagingWeight(productWeight: number) {
  if (productWeight <= 200) return 500;
  return 1000;
}

function getPostcodeDistrict(postcode: string) {
  const clean = postcode.toUpperCase().replace(/\s+/g, "");
  const match = clean.match(/^([A-Z]{1,2})(\d{1,2})/);

  if (!match) return null;

  return {
    area: match[1],
    district: Number(match[2]),
  };
}

function isRemotePostcode(postcode: string) {
  const result = getPostcodeDistrict(postcode);
  if (!result) return false;

  const { area, district } = result;

  if (["HS", "IM", "IV", "KW", "ZE", "BT"].includes(area)) return true;

  if (area === "AB" && ((district >= 10 && district <= 16) || (district >= 21 && district <= 25) || (district >= 30 && district <= 34) || (district >= 39 && district <= 56))) return true;
  if (area === "DG" && ((district >= 3 && district <= 4) || (district >= 6 && district <= 9))) return true;
  if (area === "FK" && district >= 17 && district <= 22) return true;
  if (area === "G" && district === 63) return true;
  if (area === "KA" && district >= 27 && district <= 28) return true;
  if (area === "PA" && ((district >= 17 && district <= 18) || (district >= 20 && district <= 80))) return true;
  if (area === "PH" && (district === 3 || (district >= 5 && district <= 7) || (district >= 10 && district <= 11) || (district >= 13 && district <= 50))) return true;
  if (area === "PO" && district >= 30 && district <= 41) return true;
  if (area === "TR" && district >= 21 && district <= 25) return true;

  return false;
}

export function calculateEvriShipping(productWeightGrams: number, postcode: string) {
  if (!Number.isFinite(productWeightGrams) || productWeightGrams <= 0) {
    throw new Error("Invalid product weight.");
  }

  const packagingWeight = getPackagingWeight(productWeightGrams);
  const shippingWeight = productWeightGrams + packagingWeight;

  if (shippingWeight > 15000) {
    throw new Error("This order is too heavy for delivery.");
  }

  const rate = EVRI_STANDARD_RATES.find(rate => shippingWeight <= rate.maxGrams);

  if (!rate) {
    throw new Error("Unable to calculate delivery.");
  }

  const surcharge = isRemotePostcode(postcode) ? REMOTE_SURCHARGE : 0;
  const shippingCost = rate.price + surcharge;

  return {
    productWeightGrams,
    packagingWeightGrams: packagingWeight,
    shippingWeightGrams: shippingWeight,
    baseShippingCost: rate.price,
    remoteSurcharge: surcharge,
    shippingCost: Number(shippingCost.toFixed(2)),
    service: "Evri Standard",
  };
}