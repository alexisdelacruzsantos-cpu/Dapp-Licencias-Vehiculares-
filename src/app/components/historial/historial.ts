import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Web3Service } from '../../services/web3.service';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './historial.html',
  styleUrls: ['./historial.css']
})
export class HistorialComponent implements OnInit {
  public web3Service = inject(Web3Service);

  // Signals
  public cargando = signal<boolean>(false);
  public error = signal<string | null>(null);
  public filtroTipo = signal<'todos' | 'registros' | 'renovaciones'>('todos');

  // Estado local de eventos
  private eventos = signal<any[]>([]);

  // Computed para filtrar eventos
  public eventosFiltrados = computed(() => {
    const todos = this.eventos();
    const filtro = this.filtroTipo();

    if (filtro === 'todos') return todos;

    return todos.filter(e => {
      if (filtro === 'registros') return e.tipo === 'Registro';
      if (filtro === 'renovaciones') return e.tipo === 'Renovación';
      return true;
    });
  });

  ngOnInit() {
    // Cargar historial si ya está conectado
    if (this.web3Service.isConnected() && this.web3Service.isCorrectNetwork()) {
      this.cargarHistorial();
    }
  }

  async cargarHistorial() {
    if (!this.web3Service.isConnected()) return;

    this.cargando.set(true);
    this.error.set(null);

    try {
      const eventos = await this.web3Service.obtenerTodosLosEventos(20);
      this.eventos.set(eventos);
    } catch (err: any) {
      console.error('Error al cargar historial:', err);
      this.error.set('Error al cargar el historial de transacciones');
    } finally {
      this.cargando.set(false);
    }
  }

  cambiarFiltro(filtro: 'todos' | 'registros' | 'renovaciones') {
    this.filtroTipo.set(filtro);
  }

  formatearHash(hash: string): string {
    if (!hash) return '';
    return `${hash.substring(0, 6)}...${hash.substring(hash.length - 4)}`;
  }

  copiarHash(hash: string) {
    navigator.clipboard.writeText(hash).then(() => {
      // Podríamos mostrar un toast aquí
      console.log('Hash copiado');
    });
  }

  verEnEtherscan(hash: string) {
    window.open(`https://sepolia.etherscan.io/tx/${hash}`, '_blank');
  }

  formatearFechaAntiguedad(timestamp: any): string {
    if (!timestamp) return 'N/A';

    // Try to parse as number
    const seconds = Number(timestamp);
    if (isNaN(seconds)) return timestamp.toString();

    // If it's a small number (e.g. < 3000), it might be legacy year data
    // We can just return it as is or try to format it?
    // Let's assume everything > 100000 is a timestamp
    if (seconds < 100000) return seconds.toString();

    const date = new Date(seconds * 1000);
    // Use UTC methods to avoid timezone offset issues
    const day = date.getUTCDate().toString().padStart(2, '0');
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }
}