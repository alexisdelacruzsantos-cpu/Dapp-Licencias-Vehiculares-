import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistorialComponent } from './historial';
import { Web3Service } from '../../services/web3.service';
import { signal } from '@angular/core';

describe('Historial', () => {
  let component: HistorialComponent;
  let fixture: ComponentFixture<HistorialComponent>;
  let web3ServiceMock: any;

  beforeEach(async () => {
    web3ServiceMock = {
      isConnected: signal(true),
      isCorrectNetwork: signal(true),
      contract: {}, // Mock contract object
      obtenerTodosLosEventos: jasmine.createSpy('obtenerTodosLosEventos').and.returnValue(Promise.resolve([]))
    };

    await TestBed.configureTestingModule({
      imports: [HistorialComponent],
      providers: [
        { provide: Web3Service, useValue: web3ServiceMock }
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(HistorialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load history on init if connected', () => {
    expect(web3ServiceMock.obtenerTodosLosEventos).toHaveBeenCalled();
  });
});

