import { type AlertStrategy } from './interfaces/strategies/AlertStrategy.js';
import { BinanceService } from './BinanceService.js';

export class PriceMonitor {
  private strategies: AlertStrategy[] = [];
  private isMonitoring: boolean = false;
  private binanceService: BinanceService;
  private lastPrice: number = 0;
  private priceUpdateCount: number = 0;

  constructor(
    private symbol: string
  ) {
    const formattedSymbol = BinanceService.validateSymbol(symbol);
    this.binanceService = new BinanceService(formattedSymbol);
  }

  addStrategy(strategy: AlertStrategy): void {
    this.strategies.push(strategy);
  }

  startMonitoring(): void {
    if (this.isMonitoring) {
      console.log('⚠️ Monitoramento já está em andamento');
      return;
    }

    this.isMonitoring = true;
    console.log(`📊 Iniciando monitoramento de ${this.symbol}`);
    console.log('⏹️  Pressione Ctrl+C para parar\n');

    this.binanceService.connect((price: number) => {
      this.handlePriceUpdate(price);
    });
  }

  private handlePriceUpdate(price: number): void {
    this.priceUpdateCount++;
    this.lastPrice = price;

    if (this.priceUpdateCount % 10 === 0) {
      const timestamp = new Date().toLocaleTimeString();
      console.log(`💰 ${timestamp} - ${this.symbol.toUpperCase()}: $${price.toFixed(2)}`);
    }

    this.strategies.forEach(strategy => {
      strategy.checkAlert(price, this.symbol);
    });
  }

  stopMonitoring(): void {
    this.isMonitoring = false;
    this.binanceService.disconnect();
    console.log('\n🛑 Monitoramento interrompido.');
  }

  getConnectionStatus(): boolean {
    return this.binanceService.getConnectionStatus();
  }

  getLastPrice(): number {
    return this.lastPrice;
  }
}