export interface AlertStrategy {
  checkAlert(currentPrice: number, coin: string): boolean;
  getType(): string;
}