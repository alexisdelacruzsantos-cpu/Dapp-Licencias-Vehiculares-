import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RenovarLicencia } from './renovar-licencia';

describe('RenovarLicencia', () => {
  let component: RenovarLicencia;
  let fixture: ComponentFixture<RenovarLicencia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RenovarLicencia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RenovarLicencia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
