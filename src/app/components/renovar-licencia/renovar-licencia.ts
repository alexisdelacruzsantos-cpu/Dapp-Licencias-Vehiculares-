import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Web3Service, Licencia } from '../../services/web3.service';

@Component({
  selector: 'app-renovar-licencia',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './renovar-licencia.html',
  styleUrl: './renovar-licencia.css',
})
export class RenovarLicencia {
  curpBusqueda = signal<string>('');
  licenciaEncontrada = signal<Licencia | null>(null);
  buscando = signal<boolean>(false);
  errorBusqueda = signal<string>('');

  // Formulario de renovación
  nuevaFechaExpiracion = signal<string>('');
  nuevaAntiguedad = signal<string>(''); // Date string YYYY-MM-DD

  renovando = signal<boolean>(false);
  errorRenovacion = signal<string>('');
  exitoRenovacion = signal<boolean>(false);

  constructor(public web3Service: Web3Service) { }

  /**
   * Conectar wallet
   */
  async conectarWallet() {
    await this.web3Service.connectWallet();
  }

  /**
   * Buscar licencia para renovar
   */
  async buscarLicencia() {
    const curp = this.curpBusqueda().trim().toUpperCase();

    if (!curp || curp.length !== 18) {
      this.errorBusqueda.set('Ingresa un CURP válido de 18 caracteres');
      return;
    }

    if (!this.web3Service.isConnected()) {
      this.errorBusqueda.set('Conecta tu wallet primero');
      return;
    }

    this.buscando.set(true);
    this.errorBusqueda.set('');
    this.licenciaEncontrada.set(null);
    this.exitoRenovacion.set(false);

    try {
      const licencia = await this.web3Service.consultarLicencia(curp);
      if (licencia) {
        this.licenciaEncontrada.set(licencia);
        // Pre-fill expiration date (today + 3 years)
        const today = new Date();
        today.setFullYear(today.getFullYear() + 3);
        this.nuevaFechaExpiracion.set(today.toISOString().split('T')[0]);

        // Pre-fill antiquity (today)
        this.nuevaAntiguedad.set(new Date().toISOString().split('T')[0]);
      } else {
        this.errorBusqueda.set('No se encontró licencia con ese CURP');
      }
    } catch (error) {
      console.error('Error buscando licencia:', error);
      this.errorBusqueda.set('Error al buscar la licencia');
    } finally {
      this.buscando.set(false);
    }
  }

  /**
   * Limpiar búsqueda
   */
  limpiarBusqueda() {
    this.curpBusqueda.set('');
    this.licenciaEncontrada.set(null);
    this.errorBusqueda.set('');
    this.exitoRenovacion.set(false);
  }

  /**
   * Formatear fecha para mostrar
   */
  formatearFecha(fecha: string): string {
    if (!fecha) return '';
    // If it's YYYY-MM-DD
    if (fecha.includes('-')) {
      const [year, month, day] = fecha.split('-');
      return `${day}/${month}/${year}`;
    }
    return fecha;
  }

  /**
   * Formatear timestamp de antigüedad
   */
  formatearAntiguedad(timestamp: bigint): string {
    if (!timestamp) return 'N/A';
    const date = new Date(Number(timestamp) * 1000);
    const day = date.getUTCDate().toString().padStart(2, '0');
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }

  /**
   * Ejecutar renovación
   */
  async renovar() {
    if (!this.licenciaEncontrada()) return;

    if (!this.nuevaFechaExpiracion() || !this.nuevaAntiguedad()) {
      this.errorRenovacion.set('Todos los campos son requeridos');
      return;
    }

    this.renovando.set(true);
    this.errorRenovacion.set('');

    try {
      // Format expiration date to DD/MM/YYYY if needed, but contract takes string.
      // Usually we store DD/MM/YYYY in contract for display.
      const [yearExp, monthExp, dayExp] = this.nuevaFechaExpiracion().split('-');
      const fechaExpiracionFormateada = `${dayExp}/${monthExp}/${yearExp}`;

      // Convert antiquity date to timestamp
      const antiguedadTimestamp = Math.floor(new Date(this.nuevaAntiguedad()).getTime() / 1000);

      const exito = await this.web3Service.renovarLicencia(
        this.licenciaEncontrada()!.curp,
        fechaExpiracionFormateada,
        antiguedadTimestamp
      );

      if (exito) {
        this.exitoRenovacion.set(true);
        this.licenciaEncontrada.set(null); // Clear to show success state
      } else {
        this.errorRenovacion.set('No se pudo renovar la licencia');
      }
    } catch (error) {
      console.error('Error en renovación:', error);
      this.errorRenovacion.set('Error al procesar la renovación');
    } finally {
      this.renovando.set(false);
    }
  }
}
