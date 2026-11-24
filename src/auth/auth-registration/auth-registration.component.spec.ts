import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthRegistrationComponent } from './auth-registration.component';

describe('AuthRegistrationComponent', () => {
  let component: AuthRegistrationComponent;
  let fixture: ComponentFixture<AuthRegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthRegistrationComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthRegistrationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });

  it('should select only one gender', async (): Promise<void> => {
    const radios: HTMLInputElement[] =
      fixture.nativeElement.querySelectorAll('input[type="radio"]');

    radios[1].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(radios[1].checked).toBe(true);
    expect(radios[0].checked).toBe(false);
  });

  it('should show validation errors on submit', async (): Promise<void> => {
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');

    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Укажите фамилию');
    expect(fixture.nativeElement.textContent).toContain('Нужно согласие на обработку данных');
  });
});
