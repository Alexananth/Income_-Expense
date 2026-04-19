// Frontend GST calculation helpers (mirrors backend logic)

export const GST_RATES = [0, 5, 12, 18, 28];

// Calculate GST for a single item
export const calcItemGST = (pricePerUnit, quantity, gstRate, gstInclusive) => {
  const gross = pricePerUnit * quantity;
  let baseAmount, totalGst;

  if (gstInclusive) {
    baseAmount = (gross * 100) / (100 + gstRate);
    totalGst = gross - baseAmount;
  } else {
    baseAmount = gross;
    totalGst = (gross * gstRate) / 100;
  }

  const cgst = totalGst / 2;
  const sgst = totalGst / 2;

  return {
    baseAmount: round2(baseAmount),
    cgst: round2(cgst),
    sgst: round2(sgst),
    totalGst: round2(totalGst),
    totalAmount: round2(baseAmount + totalGst),
  };
};

// Calculate totals for all items
export const calcInvoiceTotals = (items) => {
  return items.reduce(
    (acc, item) => {
      const gst = calcItemGST(
        Number(item.pricePerUnit),
        Number(item.quantity),
        Number(item.gstRate),
        item.gstInclusive
      );
      acc.subtotal += gst.baseAmount;
      acc.totalCgst += gst.cgst;
      acc.totalSgst += gst.sgst;
      acc.totalGst += gst.totalGst;
      acc.grandTotal += gst.totalAmount;
      return acc;
    },
    { subtotal: 0, totalCgst: 0, totalSgst: 0, totalGst: 0, grandTotal: 0 }
  );
};

const round2 = (n) => Math.round(n * 100) / 100;

// Validate Indian GST number format
export const isValidGST = (gst) =>
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gst.toUpperCase());

// Get state name from GST number first 2 digits
export const gstStateCode = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
  '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
  '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
  '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram',
  '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
  '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
  '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa',
  '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu',
  '34': 'Puducherry', '36': 'Telangana', '37': 'Andhra Pradesh',
};
