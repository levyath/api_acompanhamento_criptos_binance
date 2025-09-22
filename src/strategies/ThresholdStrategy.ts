import { type AlertStrategy } from '../interfaces/strategies/AlertStrategy.js';

export class ThresholdStrategy implements AlertStrategy {
  private lastAlertTime: number = 0;
  private alertCooldown: number = 30000; // 30 segundos entre alertas

  constructor(
    private buyThreshold: number,
    private sellThreshold: number
  ) {}

  checkAlert(currentPrice: number, coin: string): boolean {
    const now = Date.now();
    
    if (now - this.lastAlertTime < this.alertCooldown) {
      return false;
    }

    if (currentPrice <= this.buyThreshold) {
      console.log(`\x1b[32m🚨 ALERTA DE COMPRA: ${coin} caiu para $${currentPrice.toFixed(2)} (abaixo de $${this.buyThreshold})\x1b[0m`);
      this.lastAlertTime = now;
      return true;
    } else if (currentPrice >= this.sellThreshold) {
      console.log(`\x1b[31m🚨 ALERTA DE VENDA: ${coin} subiu para $${currentPrice.toFixed(2)} (acima de $${this.sellThreshold})\x1b[0m`);
      this.lastAlertTime = now;
      return true;
    }
    return false;
  }

  getType(): string {
    return 'Threshold';
  }
}