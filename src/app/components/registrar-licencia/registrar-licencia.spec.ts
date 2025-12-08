import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrarLicencia } from './registrar-licencia';

describe('RegistrarLicencia', () => {
  let component: RegistrarLicencia;
  let fixture: ComponentFixture<RegistrarLicencia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistrarLicencia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistrarLicencia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
