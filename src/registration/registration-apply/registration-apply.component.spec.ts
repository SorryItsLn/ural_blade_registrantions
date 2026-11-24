import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { RegistrationApplyComponent } from './registration-apply.component';

describe('RegistrationApplyComponent', () => {
  let component: RegistrationApplyComponent;
  let fixture: ComponentFixture<RegistrationApplyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistrationApplyComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistrationApplyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
