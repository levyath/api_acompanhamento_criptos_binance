import { type AlertStrategy } from '../interfaces/strategies/AlertStrategy.js';

export class VariationStrategy implements AlertStrategy {
  private priceHistory: { timestamp: number; price: number }[] = [];
  private lastAlertTime: number = 0;
  private alertCooldown: number = 30000; // 30 segundos entre alertas

  constructor(
    private percent: number,
    private minutes: number
  ) {}

  checkAlert(currentPrice: number, coin: string): boolean {
    const now = Date.now();
    
    // Adicionar preço atual ao histórico
    this.priceHistory.push({ timestamp: now, price: currentPrice });

    // Remover dados antigos
    this.priceHistory = this.priceHistory.filter(
      (entry) => now - entry.timestamp <= this.minutes * 60 * 1000
    );

    // Verificar se temos dados suficientes
    if (this.priceHistory.length < 2) {
      return false;
    }

    // Verificar cooldown
    if (now - this.lastAlertTime < this.alertCooldown) {
      return false;
    }

    const initialPrice = this.priceHistory[0]!.price;
    const variation = ((currentPrice - initialPrice) / initialPrice) * 100;

    if (Math.abs(variation) >= this.percent) {
      const direction = variation >= 0 ? 'subiu' : 'caiu';
      const color = variation >= 0 ? '\x1b[31m' : '\x1b[32m'; // Vermelho para alta, verde para baixa
      console.log(`${color}🚨 ALERTA DE VARIAÇÃO: ${coin} ${direction} ${Math.abs(variation).toFixed(2)}% em ${this.minutes} minutos\x1b[0m`);
      this.lastAlertTime = now;
      return true;
    }

    return false;
  }

  getType(): string {
    return 'Variation';
  }
}