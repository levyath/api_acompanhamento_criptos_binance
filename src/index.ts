import { PriceMonitor } from './PriceMonitor.js';
import { ThresholdStrategy } from './strategies/ThresholdStrategy.js';
import { VariationStrategy } from './strategies/VariationStrategy.js';
import * as readline from 'readline';
import * as fs from 'fs';
import { type Config } from './interfaces/Config.js'

function loadConfig(): Config {
  try {
    const raw = fs.readFileSync('src/config.json', 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Erro ao carregar configuração. Usando valores padrão.');
    return {
      moeda: 'btcusdt',
      buy_threshold: 50000,
      sell_threshold: 70000,
      variation_percent: 5,
      variation_minutes: 15
    };
  }
}

function setupReadline(): readline.Interface {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
}

async function main() {
  const config = loadConfig();
  const rl = setupReadline();

  console.log('=== MONITOR DE CRIPTOMOEDAS (BINANCE) ===\n');
  console.log('📋 Configuração carregada:');
  console.log(`   Moeda: ${config.moeda}`);
  console.log(`   Limite de compra: $${config.buy_threshold}`);
  console.log(`   Limite de venda: $${config.sell_threshold}`);
  console.log(`   Variação: ${config.variation_percent}% em ${config.variation_minutes} minutos\n`);

  const thresholdStrategy = new ThresholdStrategy(
    config.buy_threshold,
    config.sell_threshold
  );

  const variationStrategy = new VariationStrategy(
    config.variation_percent,
    config.variation_minutes
  );

  const monitor = new PriceMonitor(config.moeda);
  monitor.addStrategy(thresholdStrategy);
  monitor.addStrategy(variationStrategy);

  rl.on('line', (input) => {
    switch (input.trim().toLowerCase()) {
      case 'status':
        console.log(`\n📊 Status: ${monitor.getConnectionStatus() ? 'Conectado' : 'Desconectado'}`);
        console.log(`💰 Preço atual: $${monitor.getLastPrice().toFixed(2)}`);
        break;
      case 'estrategias':
        console.log('\n🎯 Estratégias ativas:');
        console.log('   - ThresholdStrategy (Compra/Venda)');
        console.log('   - VariationStrategy (Variação Percentual)');
        break;
      case 'help':
        displayHelp();
        break;
      case 'sair':
        console.log('\n👋 Encerrando monitoramento...');
        monitor.stopMonitoring();
        rl.close();
        process.exit(0);
        break;
      default:
        console.log(`Comando não reconhecido: "${input}". Digite "help" para ver os comandos disponíveis.`);
    }
  });

  process.on('SIGINT', () => {
    console.log('\n\n🛑 Recebido comando de interrupção (Ctrl+C)');
    monitor.stopMonitoring();
    rl.close();
    process.exit(0);
  });

  function displayHelp(): void {
    console.log('\nComandos disponíveis:');
    console.log('  status    - Mostrar status da conexão e preço atual');
    console.log('  strategies - Listar estratégias ativas');
    console.log('  help      - Mostrar esta ajuda');
    console.log('  exit      - Sair do programa\n');
  }

  displayHelp();

  monitor.startMonitoring();
}

main().catch(console.error);