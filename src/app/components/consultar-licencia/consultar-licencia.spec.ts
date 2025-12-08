import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultarLicencia } from './consultar-licencia';

describe('ConsultarLicencia', () => {
  let component: ConsultarLicencia;
  let fixture: ComponentFixture<ConsultarLicencia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultarLicencia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultarLicencia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
