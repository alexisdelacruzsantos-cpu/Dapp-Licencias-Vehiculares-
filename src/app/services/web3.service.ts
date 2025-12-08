import { Injectable, signal } from '@angular/core';
import { BrowserProvider, Contract, formatUnits } from 'ethers';
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '../contracts/LicenciasVehicularesVeracruz.abi';

export interface Licencia {
  nombreCompleto: string;
  curp: string;
  fechaNacimiento: string;
  fechaEmision: string;
  fechaExpiracion: string;
  identificadorConductor: string;
  sexo: string;
  grupoSanguineo: string;
  donadorOrganos: boolean;
  antiguedad: bigint;
  lugar: string;
}

@Injectable({
  providedIn: 'root'
})
export class Web3Service {
  // Signals para manejo de estado reactivo (Zoneless)
  public account = signal<string | null>(null);
  public isConnected = signal<boolean>(false);
  public networkName = signal<string>('');
  public isCorrectNetwork = signal<boolean>(false);

  private provider: BrowserProvider | null = null;
  private contract: Contract | null = null;
  private readonly SEPOLIA_CHAIN_ID = '0xaa36a7'; // 11155111 en hexadecimal

  constructor() {
    this.checkIfWalletIsConnected();
  }

  /**
   * Verifica si MetaMask está instalado
   */
  private isMetaMaskInstalled(): boolean {
    const { ethereum } = window as any;
    return Boolean(ethereum && ethereum.isMetaMask);
  }

  /**
   * Verifica si la wallet ya está conectada al cargar la página
   */
  private async checkIfWalletIsConnected(): Promise<void> {
    if (!this.isMetaMaskInstalled()) {
      console.log('MetaMask no está instalado');
      return;
    }

    const { ethereum } = window as any;
    const accounts = await ethereum.request({ method: 'eth_accounts' });

    if (accounts.length > 0) {
      await this.connectWallet();
    }
  }

  /**
   * Conectar con MetaMask
   */
  async connectWallet(): Promise<void> {
    try {
      if (!this.isMetaMaskInstalled()) {
        alert('Por favor instala MetaMask para usar esta aplicación');
        window.open('https://metamask.io/download/', '_blank');
        return;
      }

      const { ethereum } = window as any;

      // Solicitar acceso a las cuentas
      const accounts = await ethereum.request({
        method: 'eth_requestAccounts'
      });

      this.account.set(accounts[0]);
      this.isConnected.set(true);

      // Inicializar provider y contrato
      this.provider = new BrowserProvider(ethereum);
      const signer = await this.provider.getSigner();
      this.contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // Verificar red
      await this.checkNetwork();

      // Escuchar cambios de cuenta
      ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          this.account.set(accounts[0]);
        } else {
          this.disconnectWallet();
        }
      });

      // Escuchar cambios de red
      ethereum.on('chainChanged', () => {
        window.location.reload();
      });

      console.log('Conectado a:', accounts[0]);
    } catch (error) {
      console.error('Error al conectar wallet:', error);
      alert('Error al conectar con MetaMask');
    }
  }

  /**
   * Desconectar wallet
   */
  disconnectWallet(): void {
    this.account.set(null);
    this.isConnected.set(false);
    this.provider = null;
    this.contract = null;
  }

  /**
   * Verificar que estemos en la red Sepolia
   */
  private async checkNetwork(): Promise<void> {
    if (!this.provider) return;

    try {
      const network = await this.provider.getNetwork();
      const chainId = '0x' + network.chainId.toString(16);

      this.networkName.set(network.name);
      this.isCorrectNetwork.set(chainId === this.SEPOLIA_CHAIN_ID);

      if (!this.isCorrectNetwork()) {
        alert('Por favor cambia a la red Sepolia en MetaMask');
      }
    } catch (error) {
      console.error('Error al verificar red:', error);
    }
  }

  /**
   * Cambiar a la red Sepolia
   */
  async switchToSepolia(): Promise<void> {
    try {
      const { ethereum } = window as any;
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: this.SEPOLIA_CHAIN_ID }],
      });
    } catch (error: any) {
      // Si la red no está agregada, la agregamos
      if (error.code === 4902) {
        try {
          await (window as any).ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: this.SEPOLIA_CHAIN_ID,
              chainName: 'Sepolia Test Network',
              rpcUrls: ['https://sepolia.infura.io/v3/'],
              nativeCurrency: {
                name: 'Sepolia ETH',
                symbol: 'ETH',
                decimals: 18
              },
              blockExplorerUrls: ['https://sepolia.etherscan.io/']
            }]
          });
        } catch (addError) {
          console.error('Error al agregar red Sepolia:', addError);
        }
      }
    }
  }

  /**
   * Consultar una licencia por CURP
   */
  async consultarLicencia(curp: string): Promise<Licencia | null> {
    if (!this.contract) {
      alert('Por favor conecta tu wallet primero');
      return null;
    }

    if (!this.isCorrectNetwork()) {
      alert('Por favor cambia a la red Sepolia');
      return null;
    }

    try {
      console.log('Consultando CURP:', curp);

      const resultado = await this.contract['consultarLicencia'](curp);

      const licencia: Licencia = {
        nombreCompleto: resultado.nombreCompleto,
        curp: resultado.curp,
        fechaNacimiento: resultado.fechaNacimiento,
        fechaEmision: resultado.fechaEmision,
        fechaExpiracion: resultado.fechaExpiracion,
        identificadorConductor: resultado.identificadorConductor,
        sexo: resultado.sexo,
        grupoSanguineo: resultado.grupoSanguineo,
        donadorOrganos: resultado.donadorOrganos,
        antiguedad: resultado.antiguedad,
        lugar: resultado.lugar
      };

      console.log('Licencia encontrada:', licencia);
      return licencia;
    } catch (error: any) {
      console.error('Error al consultar licencia:', error);

      if (error.message.includes('Licencia no encontrada')) {
        alert('No se encontró ninguna licencia con ese CURP');
      } else {
        alert('Error al consultar la licencia. Verifica tu conexión.');
      }

      return null;
    }
  }

  /**
   * Obtener balance de la cuenta conectada
   */
  async getBalance(): Promise<string> {
    if (!this.provider || !this.account()) return '0';

    try {
      const balance = await this.provider.getBalance(this.account()!);
      return formatUnits(balance, 18);
    } catch (error) {
      console.error('Error al obtener balance:', error);
      return '0';
    }
  }

  /**   * Registrar una nueva licencia
   */

  async registrarLicencia(
    nombreCompleto: string,
    curp: string,
    fechaNacimiento: string,
    fechaEmision: string,
    fechaExpiracion: string,
    identificadorConductor: string,
    sexo: string,
    grupoSanguineo: string,
    donadorOrganos: boolean,
    antiguedad: number,
    lugar: string
  ): Promise<boolean> {
    if (!this.contract) {
      alert('Por favor conecta tu wallet primero');
      return false;
    }

    if (!this.isCorrectNetwork()) {
      alert('Por favor cambia a la red Sepolia');
      return false;
    }

    try {
      console.log('Registrando licencia para:', curp);

      const tx = await this.contract['registrarLicencia'](
        nombreCompleto,
        curp,
        fechaNacimiento,
        fechaEmision,
        fechaExpiracion,
        identificadorConductor,
        sexo,
        grupoSanguineo,
        donadorOrganos,
        antiguedad,
        lugar
      );

      console.log('Transacción enviada:', tx.hash);
      alert('Transacción enviada. Esperando confirmación...');

      const receipt = await tx.wait();
      console.log('Transacción confirmada:', receipt);

      alert('¡Licencia registrada exitosamente!');
      return true;
    } catch (error: any) {
      console.error('Error al registrar licencia:', error);

      if (error.message.includes('La licencia ya esta registrada')) {
        alert('Esta licencia ya está registrada');
      } else if (error.message.includes('Solo el propietario')) {
        alert('Solo el propietario del contrato puede registrar licencias');
      } else {
        alert('Error al registrar la licencia: ' + error.message);
      }

      return false;
    }
  }

  /**
   * Renovar una licencia existente
   */
  async renovarLicencia(
    curp: string,
    nuevaFechaExpiracion: string,
    nuevaAntiguedad: number
  ): Promise<boolean> {
    if (!this.contract) {
      alert('Por favor conecta tu wallet primero');
      return false;
    }

    if (!this.isCorrectNetwork()) {
      alert('Por favor cambia a la red Sepolia');
      return false;
    }

    try {
      console.log('Renovando licencia para:', curp);

      const tx = await this.contract['renovarLicencia'](
        curp,
        nuevaFechaExpiracion,
        nuevaAntiguedad
      );

      console.log('Transacción enviada:', tx.hash);
      alert('Transacción enviada. Esperando confirmación...');

      const receipt = await tx.wait();
      console.log('Transacción confirmada:', receipt);

      alert('¡Licencia renovada exitosamente!');
      return true;
    } catch (error: any) {
      console.error('Error al renovar licencia:', error);

      if (error.message.includes('Licencia no encontrada')) {
        alert('No existe una licencia registrada con ese CURP');
      } else if (error.message.includes('Solo el propietario')) {
        alert('Solo el propietario del contrato puede renovar licencias');
      } else {
        alert('Error al renovar la licencia: ' + error.message);
      }

      return false;
    }
  }

  /**
   * Obtener eventos de licencias registradas
   */
  async obtenerEventosRegistro(limite: number = 10): Promise<any[]> {
    if (!this.contract || !this.provider) {
      return [];
    }

    try {
      const filter = this.contract.filters['LicenciaRegistrada']();
      const currentBlock = await this.provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 200000); // Últimos ~200000 bloques (aprox 1 mes)

      const events = await this.contract.queryFilter(filter, fromBlock, currentBlock);

      const eventosFormateados = await Promise.all(
        events.slice(-limite).reverse().map(async (event: any) => {
          const block = await event.getBlock();

          // Helper to safely convert to string
          const safeToString = (val: any) => {
            try {
              if (val === null || val === undefined) return 'N/A';
              if (typeof val === 'string') return val;
              if (typeof val === 'object') {
                if (val.hash) return val.hash;
                return JSON.stringify(val, (key, value) =>
                  typeof value === 'bigint' ? value.toString() : value
                );
              }
              return String(val);
            } catch (e: any) {
              return 'Error: ' + e.message;
            }
          };

          let curpVal = event.args['curp'] || event.args[0];

          // If CURP is indexed (hash), try to get it from transaction input data
          if (typeof curpVal === 'object' || (typeof curpVal === 'string' && curpVal.startsWith('0x') && curpVal.length === 66)) {
            try {
              const tx = await event.getTransaction();
              const decodedTx = this.contract?.interface.parseTransaction({ data: tx.data, value: tx.value });
              if (decodedTx && decodedTx.args) {
                // registrarLicencia args: _nombreCompleto, _curp, ...
                // _curp is the 2nd argument (index 1)
                curpVal = decodedTx.args[1];
              }
            } catch (err) {
              console.error('Error decoding transaction for CURP:', err);
            }
          }

          const nombreVal = event.args['nombreCompleto'] || event.args[1];
          const fechaVal = event.args['fechaEmision'] || event.args[3];

          return {
            curp: safeToString(curpVal),
            nombreCompleto: safeToString(nombreVal),
            fechaEmision: safeToString(fechaVal),
            blockNumber: event.blockNumber,
            transactionHash: event.transactionHash,
            timestamp: new Date(block.timestamp * 1000).toLocaleString('es-MX'),
            tipo: 'Registro'
          };
        })
      );

      return eventosFormateados;
    } catch (error) {
      console.error('Error al obtener eventos de registro:', error);
      return [];
    }
  }

  /**
   * Obtener eventos de licencias renovadas
   */
  async obtenerEventosRenovacion(limite: number = 10): Promise<any[]> {
    if (!this.contract || !this.provider) {
      return [];
    }

    try {
      const filter = this.contract.filters['LicenciaRenovada']();
      const currentBlock = await this.provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 200000);

      const events = await this.contract.queryFilter(filter, fromBlock, currentBlock);

      const eventosFormateados = await Promise.all(
        events.slice(-limite).reverse().map(async (event: any) => {
          const block = await event.getBlock();

          const safeToString = (val: any) => {
            try {
              if (val === null || val === undefined) return 'N/A';
              if (typeof val === 'string') return val;
              if (typeof val === 'object') {
                if (val.hash) return val.hash;
                return JSON.stringify(val, (key, value) =>
                  typeof value === 'bigint' ? value.toString() : value
                );
              }
              return String(val);
            } catch (e: any) {
              return 'Error: ' + e.message;
            }
          };

          let curpVal = event.args['curp'] || event.args[0];

          // If CURP is indexed (hash), try to get it from transaction input data
          if (typeof curpVal === 'object' || (typeof curpVal === 'string' && curpVal.startsWith('0x') && curpVal.length === 66)) {
            try {
              const tx = await event.getTransaction();
              const decodedTx = this.contract?.interface.parseTransaction({ data: tx.data, value: tx.value });
              if (decodedTx && decodedTx.args) {
                // renovarLicencia args: _curp, _nuevaFechaExpiracion, ...
                // _curp is the 1st argument (index 0)
                curpVal = decodedTx.args[0];
              }
            } catch (err) {
              console.error('Error decoding transaction for CURP:', err);
            }
          }

          const fechaVal = event.args['nuevaFechaExpiracion'] || event.args[1];
          const antiguedadVal = event.args['nuevaAntiguedad'] || event.args[2];

          return {
            curp: safeToString(curpVal),
            nuevaFechaExpiracion: safeToString(fechaVal),
            nuevaAntiguedad: safeToString(antiguedadVal),
            blockNumber: event.blockNumber,
            transactionHash: event.transactionHash,
            timestamp: new Date(block.timestamp * 1000).toLocaleString('es-MX'),
            tipo: 'Renovación'
          };
        })
      );

      return eventosFormateados;
    } catch (error) {
      console.error('Error al obtener eventos de renovación:', error);
      return [];
    }
  }

  /**
   * Obtener todos los eventos combinados
   */
  async obtenerTodosLosEventos(limite: number = 20): Promise<any[]> {
    const registros = await this.obtenerEventosRegistro(limite);
    const renovaciones = await this.obtenerEventosRenovacion(limite);

    const todos = [...registros, ...renovaciones];

    // Ordenar por blockNumber descendente
    todos.sort((a, b) => b.blockNumber - a.blockNumber);

    return todos.slice(0, limite);
  }
}
