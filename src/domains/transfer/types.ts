export type TransferRequest = {
  amount: number;
  description: string;
  from: string;
  to: string;
};

export type TransferResponse = {
  amount: number;
  from: string;
  narration: string;
  to: string;
  transactionDate: string;
  transactionId: string;
  transactionRef: string;
};
