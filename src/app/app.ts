import { Component, signal } from '@angular/core';
import { NavbarComponent } from './components/navbar/navbar';
import { ConsultarLicenciaComponent } from './components/consultar-licencia/consultar-licencia';
import { RegistrarLicenciaComponent } from './components/registrar-licencia/registrar-licencia';
import { HistorialComponent } from './components/historial/historial';
import { RenovarLicencia } from './components/renovar-licencia/renovar-licencia';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavbarComponent, ConsultarLicenciaComponent, RegistrarLicenciaComponent, HistorialComponent, RenovarLicencia],
  template: `
    <div class="app-container">
      <app-navbar (cambioVista)="vistaActual.set($event)"></app-navbar>
      
      <main class="main-content">
        @if (vistaActual() === 'consultar') {
          <app-consultar-licencia></app-consultar-licencia>
        } @else if (vistaActual() === 'registrar') {
          <app-registrar-licencia></app-registrar-licencia>
        } @else if (vistaActual() === 'renovar') {
          <app-renovar-licencia></app-renovar-licencia>
        } @else if (vistaActual() === 'historial') {
          <app-historial></app-historial>
        }
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    .main-content {
      padding: 30px 20px;
    }
  `]
})
export class AppComponent {
  vistaActual = signal<'consultar' | 'registrar' | 'historial' | 'renovar'>('consultar');
  title = 'licencias-veracruz-dapp';
}