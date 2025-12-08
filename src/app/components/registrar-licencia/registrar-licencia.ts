import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Web3Service } from '../../services/web3.service';

interface FormularioLicencia {
  nombreCompleto: string;
  curp: string;
  fechaNacimiento: string;
  fechaEmision: string;
  fechaExpiracion: string;
  identificadorConductor: string;
  sexo: string;
  grupoSanguineo: string;
  donadorOrganos: boolean;
  antiguedad: string; // Changed to string for date input
  lugar: string;
}

@Component({
  selector: 'app-registrar-licencia',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registrar-licencia.html',
  styleUrl: './registrar-licencia.css'
})
export class RegistrarLicenciaComponent {
  formulario = signal<FormularioLicencia>({
    nombreCompleto: '',
    curp: '',
    fechaNacimiento: '',
    fechaEmision: '',
    fechaExpiracion: '',
    identificadorConductor: '',
    sexo: 'M',
    grupoSanguineo: 'O+',
    donadorOrganos: false,
    antiguedad: '', // Initialized as empty string
    lugar: 'Veracruz, Ver.'
  });

  registrando = signal<boolean>(false);
  errorRegistro = signal<string>('');
  exitoRegistro = signal<boolean>(false);
  mensajeExito = signal<string>('');

  gruposSanguineos = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  constructor(public web3Service: Web3Service) { }

  /**
   * Actualizar campo del formulario
   */
  actualizarCampo(campo: keyof FormularioLicencia, valor: any): void {
    this.formulario.update(form => ({
      ...form,
      [campo]: valor
    }));
  }

  /**
   * Método helper para parseInt en el template
   */
  parseIntValue(value: string): number {
    return parseInt(value) || 0;
  }

  /**
   * Validar formulario
   */
  validarFormulario(): string | null {
    const form = this.formulario();

    if (!form.nombreCompleto.trim()) {
      return 'El nombre completo es requerido';
    }

    if (!form.curp.trim() || form.curp.length !== 18) {
      return 'El CURP debe tener 18 caracteres';
    }

    if (!form.fechaNacimiento) {
      return 'La fecha de nacimiento es requerida';
    }

    if (!form.fechaEmision) {
      return 'La fecha de emisión es requerida';
    }

    if (!form.fechaExpiracion) {
      return 'La fecha de expiración es requerida';
    }

    if (!form.identificadorConductor.trim()) {
      return 'El identificador del conductor es requerido';
    }

    if (!form.antiguedad) {
      return 'La fecha de antigüedad es requerida';
    }

    return null;
  }

  /**
   * Registrar licencia en el blockchain
   */
  async registrarLicencia(): Promise<void> {
    // Validar conexión
    if (!this.web3Service.isConnected()) {
      this.errorRegistro.set('Por favor conecta tu wallet primero');
      return;
    }

    if (!this.web3Service.isCorrectNetwork()) {
      this.errorRegistro.set('Por favor cambia a la red Sepolia');
      return;
    }

    // Validar formulario
    const errorValidacion = this.validarFormulario();
    if (errorValidacion) {
      this.errorRegistro.set(errorValidacion);
      return;
    }

    this.registrando.set(true);
    this.errorRegistro.set('');
    this.exitoRegistro.set(false);

    try {
      const form = this.formulario();

      // Convert date string to timestamp (seconds)
      const antiguedadTimestamp = Math.floor(new Date(form.antiguedad).getTime() / 1000);

      const resultado = await this.web3Service.registrarLicencia(
        form.nombreCompleto,
        form.curp.toUpperCase(),
        this.formatearFecha(form.fechaNacimiento),
        this.formatearFecha(form.fechaEmision),
        this.formatearFecha(form.fechaExpiracion),
        form.identificadorConductor,
        form.sexo,
        form.grupoSanguineo,
        form.donadorOrganos,
        antiguedadTimestamp,
        form.lugar
      );

      if (resultado) {
        this.exitoRegistro.set(true);
        this.mensajeExito.set(`Licencia registrada exitosamente para ${form.nombreCompleto}`);
        this.limpiarFormulario();
      } else {
        this.errorRegistro.set('Error al registrar la licencia');
      }
    } catch (error: any) {
      console.error('Error al registrar:', error);
      this.errorRegistro.set(error.message || 'Error al registrar la licencia');
    } finally {
      this.registrando.set(false);
    }
  }

  /**
   * Limpiar formulario
   */
  limpiarFormulario(): void {
    this.formulario.set({
      nombreCompleto: '',
      curp: '',
      fechaNacimiento: '',
      fechaEmision: '',
      fechaExpiracion: '',
      identificadorConductor: '',
      sexo: 'M',
      grupoSanguineo: 'O+',
      donadorOrganos: false,
      antiguedad: '',
      lugar: 'Veracruz, Ver.'
    });
    this.errorRegistro.set('');
  }

  /**
   * Generar fecha de hoy en formato YYYY-MM-DD
   */
  obtenerFechaHoy(): string {
    return new Date().toISOString().split('T')[0];
  }

  /**
   * Calcular fecha de expiración (3 años desde emisión)
   */
  calcularFechaExpiracion(): void {
    const fechaEmision = this.formulario().fechaEmision;
    if (fechaEmision) {
      const fecha = new Date(fechaEmision);
      fecha.setFullYear(fecha.getFullYear() + 4);
      this.actualizarCampo('fechaExpiracion', fecha.toISOString().split('T')[0]);
    }
  }

  /**
   * Formatear fecha de YYYY-MM-DD a DD/MM/YYYY
   */
  private formatearFecha(fecha: string): string {
    if (!fecha) return '';
    const [year, month, day] = fecha.split('-');
    return `${day}/${month}/${year}`;
  }
}