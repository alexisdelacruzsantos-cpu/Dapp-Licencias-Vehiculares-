import { Component, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Web3Service } from '../../services/web3.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  vistaActual = signal<'consultar' | 'registrar' | 'historial' | 'renovar'>('consultar');
  cambioVista = output<'consultar' | 'registrar' | 'historial' | 'renovar'>();

  constructor(public web3Service: Web3Service) { }

  cambiarVista(vista: 'consultar' | 'registrar' | 'historial' | 'renovar'): void {
    this.vistaActual.set(vista);
    this.cambioVista.emit(vista);
  }

  async conectarWallet(): Promise<void> {
    await this.web3Service.connectWallet();
  }

  async cambiarASepolia(): Promise<void> {
    await this.web3Service.switchToSepolia();
  }

  formatearDireccion(direccion: string): string {
    if (!direccion) return '';
    return `${direccion.substring(0, 6)}...${direccion.substring(direccion.length - 4)}`;
  }
}