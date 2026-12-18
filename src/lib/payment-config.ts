import { PLAN_CONFIGS } from "./plans";

export const BASIC_PLAN_AMOUNT = PLAN_CONFIGS.basic.priceAmount;
export const BASIC_PLAN_ORIGINAL_AMOUNT = PLAN_CONFIGS.basic.originalPriceAmount;
export const PRO_PLAN_AMOUNT = PLAN_CONFIGS.pro.priceAmount;
export const PRO_PLAN_ORIGINAL_AMOUNT = PLAN_CONFIGS.pro.originalPriceAmount;

export const ADVANCED_PLAN_AMOUNT = BASIC_PLAN_AMOUNT;
export const ADVANCED_PLAN_ORIGINAL_AMOUNT = BASIC_PLAN_ORIGINAL_AMOUNT;
export const QR_EXPIRY_MINUTES = 10;

export type BankConfig = {
  accountName: string;
  accountNumber: string;
  bankBin: string;
  bankName: string;
};

export function getPaymentBankConfig(): BankConfig | null {
  const bankBin = process.env.PAYMENT_BANK_BIN?.trim() || "970422";
  const bankName = process.env.PAYMENT_BANK_NAME?.trim() || "MB Bank";
  const accountNumber = process.env.PAYMENT_BANK_ACCOUNT?.trim() || "";
  const accountName = process.env.PAYMENT_BANK_ACCOUNT_NAME?.trim() || "";

  if (!accountNumber || !/^\d{6,19}$/.test(accountNumber) || !/^\d{6}$/.test(bankBin)) {
    return null;
  }

  return {
    accountName,
    accountNumber,
    bankBin,
    bankName,
  };
}
