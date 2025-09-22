export class BinanceService {
  private ws: WebSocket | null = null;
  private reconnectInterval: number = 5000;
  private isConnected: boolean = false;

  constructor(private symbol: string) {}

  // Conectar ao WebSocket da Binance
  connect(onMessage: (price: number) => void): void {
    try {
      // Formatar símbolo para o padrão Binance (sempre em minúsculas)
      const formattedSymbol = this.symbol.toLowerCase();
      const wsUrl = `wss://stream.binance.com:9443/ws/${formattedSymbol}@trade`;
      
      console.log(`🔗 Conectando à Binance WebSocket: ${wsUrl}`);
      
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        console.log('✅ Conectado à Binance WebSocket');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const price = parseFloat(data.p);
          onMessage(price);
        } catch (error) {
          console.error('❌ Erro ao processar mensagem:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ Erro na conexão WebSocket:', error);
        this.isConnected = false;
      };

      this.ws.onclose = () => {
        console.log('⚠️ Conexão WebSocket fechada. Tentando reconectar...');
        this.isConnected = false;
        setTimeout(() => this.connect(onMessage), this.reconnectInterval);
      };

    } catch (error) {
      console.error('❌ Erro ao conectar:', error);
      setTimeout(() => this.connect(onMessage), this.reconnectInterval);
    }
  }

  disconnect(): void {
    if (this.ws) {
      console.log('🔌 Desconectando da Binance WebSocket');
      this.ws.close();
      this.ws = null;
      this.isConnected = false;
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  // Método para validar e converter símbolos
  static validateSymbol(symbol: string): string {
    const symbolMap: { [key: string]: string } = {
      'bitcoin': 'btcusdt',
      'btc': 'btcusdt',
      'ethereum': 'ethusdt',
      'eth': 'ethusdt',
      'solana': 'solusdt',
      'sol': 'solusdt',
      'cardano': 'adausdt',
      'ada': 'adausdt',
      'ripple': 'xrpusdt',
      'xrp': 'xrpusdt',
      'binancecoin': 'bnbusdt',
      'bnb': 'bnbusdt',
      'dogecoin': 'dogeusdt',
      'doge': 'dogeusdt',
      'polkadot': 'dotusdt',
      'dot': 'dotusdt',
      'litecoin': 'ltcusdt',
      'ltc': 'ltcusdt'
    };

    // Se já estiver no formato par USDT, usar diretamente
    if (symbol.toLowerCase().endsWith('usdt')) {
      return symbol.toLowerCase();
    }

    // Se for um nome conhecido, mapear para o par correspondente
    const mappedSymbol = symbolMap[symbol.toLowerCase()];
    if (mappedSymbol) {
      return mappedSymbol;
    }

    // Caso não seja reconhecido, assumir que é um símbolo Binance válido
    return symbol.toLowerCase();
  }
}