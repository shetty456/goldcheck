import type { PricePoint, Purity } from "./loan";

// 30 illustrative calendar-day closes ending 3 Dec 2026. The last row uses the
// published IBJA AM rate because a PM close was unavailable in the source PDF.
// All other rows are synthetic; this is demo data, not a sanctioning price feed.
const gold22 = [129726, 132022, 129570, 127900, 127300, 126800, 125900, 126126, 124401, 123633, 122928, 121200, 120146, 118650, 116800, 113486, 114100, 114600, 114450, 115100, 115690, 112339, 110871, 113200, 114000, 114500, 114620, 114748, 114439, 115439];
const gold24 = [141622, 144129, 141452, 139600, 138900, 138300, 137400, 137692, 135809, 134971, 134201, 132300, 131164, 129531, 127500, 123893, 124500, 125000, 124945, 125600, 126299, 122641, 121038, 123600, 124400, 124900, 125131, 125271, 124933, 126025];

export const PRICE_SOURCE_URL = "https://ibjarates.com/UploadedFiles/30DaysPdf/Pdf_9558_20261203075149755_Daily%20Opening%20and%20Closing%20Market%20Rate.pdf";
export const PRICE_AS_OF = "3 Dec 2026";

export const pricePoints: PricePoint[] = gold22.map((value, index) => {
  const date = new Date(Date.UTC(2026, 10, 4 + index)).toISOString().slice(0, 10);
  return { date, prices: { "18K": Math.round(value * 750 / 916), "22K": value, "24K": gold24[index] } };
});

export type JewelleryItem = { id: string; type: "Chain" | "Bangle" | "Ring" | "Coin"; weight: number; purity: Purity };
export const jewelleryItems: JewelleryItem[] = [
  { id: "J01", type: "Chain", weight: 20, purity: "22K" },
  { id: "J02", type: "Bangle", weight: 7, purity: "22K" },
  { id: "J03", type: "Ring", weight: 5.5, purity: "18K" },
  { id: "J04", type: "Chain", weight: 11, purity: "24K" },
  { id: "J05", type: "Coin", weight: 10, purity: "24K" },
  { id: "J06", type: "Bangle", weight: 24, purity: "22K" },
  { id: "J07", type: "Chain", weight: 28, purity: "22K" },
  { id: "J08", type: "Ring", weight: 3.8, purity: "18K" },
  { id: "J09", type: "Bangle", weight: 42, purity: "22K" },
  { id: "J10", type: "Chain", weight: 50, purity: "24K" },
];

export const sampleCustomers = [
  { id: "C01", name: "Asha", requested: 60000, itemId: "J02" },
  { id: "C02", name: "Meera", requested: 220000, itemId: "J01" },
  { id: "C03", name: "Ravi", requested: 400000, itemId: "J09" },
];

export const branches = {
  Bengaluru: [
    { name: "Indiranagar", address: "100 Feet Road · Bengaluru", wait: "8 min" },
    { name: "Koramangala", address: "80 Feet Road · Bengaluru", wait: "12 min" },
    { name: "Jayanagar", address: "4th Block · Bengaluru", wait: "18 min" },
  ],
  Mumbai: [
    { name: "Andheri West", address: "JP Road · Mumbai", wait: "9 min" },
    { name: "Dadar", address: "Gokhale Road · Mumbai", wait: "14 min" },
    { name: "Bandra", address: "Linking Road · Mumbai", wait: "19 min" },
  ],
  Delhi: [
    { name: "Connaught Place", address: "Outer Circle · New Delhi", wait: "10 min" },
    { name: "Karol Bagh", address: "Ajmal Khan Road · New Delhi", wait: "15 min" },
    { name: "Saket", address: "Select Citywalk area · New Delhi", wait: "20 min" },
  ],
};
