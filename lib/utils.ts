import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date, fmt = 'dd/MM/yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function generateCode(prefix: string, length = 6): string {
  const num = Math.floor(Math.random() * Math.pow(10, length))
    .toString()
    .padStart(length, '0');
  return `${prefix}${num}`;
}

export function generateContractNo(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `HC-${year}-${rand}`;
}

export function calculateMurabahaSchedule(
  principal: number,
  profitRate: number,
  termMonths: number,
  startDate: Date
) {
  const totalProfit = (principal * profitRate * termMonths) / (12 * 100);
  const totalPayable = principal + totalProfit;
  const installment = totalPayable / termMonths;

  const schedule = [];
  for (let i = 1; i <= termMonths; i++) {
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);
    schedule.push({
      installment_no: i,
      due_date: dueDate,
      amount_due: parseFloat(installment.toFixed(2)),
      principal_portion: parseFloat((principal / termMonths).toFixed(2)),
      profit_portion: parseFloat((totalProfit / termMonths).toFixed(2)),
    });
  }
  return { totalProfit, totalPayable, installment, schedule };
}

export function getRiskLevel(score: number): string {
  if (score >= 75) return 'Low';
  if (score >= 50) return 'Medium';
  if (score >= 25) return 'High';
  return 'Very High';
}

export function paginate(page: number, limit: number) {
  const offset = (page - 1) * limit;
  return { offset, limit };
}

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  total?: number;
  page?: number;
};

export function successResponse<T>(data: T, message?: string, total?: number): ApiResponse<T> {
  return { success: true, data, message, total };
}

export function errorResponse(error: string, status = 400): Response {
  return Response.json({ success: false, error }, { status });
}
