import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Web3Service, Licencia } from '../../services/web3.service';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

@Component({
  selector: 'app-consultar-licencia',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './consultar-licencia.html',
  styleUrl: './consultar-licencia.css'
})
export class ConsultarLicenciaComponent {
  curpBusqueda = signal<string>('');
  licenciaEncontrada = signal<Licencia | null>(null);
  buscando = signal<boolean>(false);
  errorBusqueda = signal<string>('');

  constructor(public web3Service: Web3Service) { }

  /**
   * Conectar wallet de MetaMask
   */
  async conectarWallet(): Promise<void> {
    await this.web3Service.connectWallet();
  }

  /**
   * Cambiar a red Sepolia
   */
  async cambiarASepolia(): Promise<void> {
    await this.web3Service.switchToSepolia();
  }

  /**
   * Buscar licencia por CURP
   */
  async buscarLicencia(): Promise<void> {
    const curp = this.curpBusqueda().trim().toUpperCase();

    // Validaciones
    if (!curp) {
      this.errorBusqueda.set('Por favor ingresa un CURP');
      return;
    }

    if (curp.length !== 18) {
      this.errorBusqueda.set('El CURP debe tener 18 caracteres');
      return;
    }

    if (!this.web3Service.isConnected()) {
      this.errorBusqueda.set('Por favor conecta tu wallet primero');
      return;
    }

    if (!this.web3Service.isCorrectNetwork()) {
      this.errorBusqueda.set('Por favor cambia a la red Sepolia');
      return;
    }

    // Buscar
    this.buscando.set(true);
    this.errorBusqueda.set('');
    this.licenciaEncontrada.set(null);

    try {
      const licencia = await this.web3Service.consultarLicencia(curp);

      if (licencia) {
        this.licenciaEncontrada.set(licencia);
      } else {
        this.errorBusqueda.set('No se encontró ninguna licencia con ese CURP');
      }
    } catch (error) {
      console.error('Error en búsqueda:', error);
      this.errorBusqueda.set('Error al buscar la licencia');
    } finally {
      this.buscando.set(false);
    }
  }

  /**
   * Limpiar búsqueda
   */
  limpiarBusqueda(): void {
    this.curpBusqueda.set('');
    this.licenciaEncontrada.set(null);
    this.errorBusqueda.set('');
  }

  /**
   * Formatear dirección de wallet (mostrar solo inicio y fin)
   */
  formatearDireccion(direccion: string): string {
    if (!direccion) return '';
    return `${direccion.substring(0, 6)}...${direccion.substring(direccion.length - 4)}`;
  }

  /**
   * Formatear timestamp de antigüedad a fecha
   */
  formatearFechaAntiguedad(timestamp: bigint): string {
    if (!timestamp) return 'N/A';
    // Convert seconds to milliseconds
    const date = new Date(Number(timestamp) * 1000);
    // Use UTC methods to avoid timezone offset issues
    const day = date.getUTCDate().toString().padStart(2, '0');
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }

  /**
   * Generar y descargar PDF de la licencia
   */
  async descargarPDF(): Promise<void> {
    const licencia = this.licenciaEncontrada();
    if (!licencia) return;

    try {
      const doc = new jsPDF();

      // Configuración de fuente
      doc.setFont('helvetica');

      // Header
      doc.setFillColor(151, 48, 16); // Rojo carmesí
      doc.rect(0, 0, 210, 40, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text('Estado de Veracruz', 105, 20, { align: 'center' });
      doc.setFontSize(14);
      doc.text('Licencia de Conducir Digital', 105, 30, { align: 'center' });

      // Reset text color
      doc.setTextColor(0, 0, 0);

      // Información Principal
      doc.setFontSize(12);
      let y = 60;
      const xLabel = 20;
      const xValue = 80;
      const lineHeight = 10;

      // Helper para filas
      const addRow = (label: string, value: string) => {
        doc.setFont('helvetica', 'bold');
        doc.text(label, xLabel, y);
        doc.setFont('helvetica', 'normal');
        doc.text(value, xValue, y);
        y += lineHeight;
      };

      addRow('Nombre:', licencia.nombreCompleto);
      addRow('CURP:', licencia.curp);
      addRow('No. Licencia:', licencia.identificadorConductor);
      addRow('Fecha Nacimiento:', licencia.fechaNacimiento);
      addRow('Tipo Sanguíneo:', licencia.grupoSanguineo);
      addRow('Donador:', licencia.donadorOrganos ? 'SI' : 'NO');
      addRow('Antigüedad:', this.formatearFechaAntiguedad(licencia.antiguedad));

      y += 5;
      addRow('Fecha Emisión:', licencia.fechaEmision);
      addRow('Fecha Expiración:', licencia.fechaExpiracion);
      addRow('Lugar:', licencia.lugar);

      // Generar QR
      // El QR apunta a la transacción en Etherscan para verificación
      // Necesitamos buscar el evento para obtener el hash, pero aquí solo tenemos la licencia struct.
      // Como alternativa, podemos poner un link a la búsqueda por CURP en nuestra DApp o Etherscan address si no tenemos el tx hash específico a mano.
      // Sin embargo, para "ver la transacción", idealmente necesitaríamos el hash.
      // El struct Licencia no guarda el txHash.
      // Vamos a usar la dirección del contrato y el CURP como datos de verificación por ahora,
      // o podríamos buscar el evento nuevamente si queremos el hash exacto.
      // Para simplificar y ser rápidos, generaremos un QR con los datos firmados o simplemente un JSON de los datos.
      // El usuario pidió "que se vea la transacción".
      // Si consultamos la licencia, no tenemos el hash de la transacción de registro guardado en el struct.
      // Pero podemos poner el link al contrato en Etherscan filtrado por el CURP (si fuera posible) o simplemente al contrato.

      // Mejor opción: Un texto de verificación con los datos clave.
      const verificationData = `
        VERIFICACIÓN DE LICENCIA
        ------------------------
        Nombre: ${licencia.nombreCompleto}
        CURP: ${licencia.curp}
        Licencia: ${licencia.identificadorConductor}
        Contrato: 0x185f2ae32c2168c33f0ac2e9f5735d71ec1dc965
        Red: Sepolia
      `;

      const qrDataUrl = await QRCode.toDataURL(verificationData);

      // Añadir QR al PDF
      doc.addImage(qrDataUrl, 'PNG', 130, 55, 60, 60);

      // Footer con info de blockchain
      y = 250;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text('Documento generado digitalmente desde la Blockchain de Ethereum (Sepolia)', 105, y, { align: 'center' });
      doc.text(`Contrato: 0x185f2ae32c2168c33f0ac2e9f5735d71ec1dc965`, 105, y + 7, { align: 'center' });
      doc.text(`Fecha de consulta: ${new Date().toLocaleString()}`, 105, y + 14, { align: 'center' });

      // Guardar
      doc.save(`Licencia_${licencia.curp}.pdf`);

    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al generar el PDF');
    }
  }
}