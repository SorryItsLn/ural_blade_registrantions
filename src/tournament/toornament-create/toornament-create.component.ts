import { Component, inject, signal } from '@angular/core';
import { FormField, form, minLength, required, submit, validate } from '@angular/forms/signals';

import { TournamentApiService } from '@ural-sword/modules';

export interface EventFormModel {
  name: string;
  city: string;
  date_start: string; // YYYY-MM-DD
  date_finish: string;
  time_start: string; // HH:mm (в API уходит как HH:mm:ss.SSSZ)
  time_finish: string;
  date_start_registration: string;
  date_finish_registration: string;
  contact_administrator: string;
  nominations: string[];
  users: string[];
  teams: string[];
  avatar_photo: string; // base64 / url
}

const createEmptyEvent = (): EventFormModel => ({
  name: '',
  city: '',
  date_start: '',
  date_finish: '',
  time_start: '',
  time_finish: '',
  date_start_registration: '',
  date_finish_registration: '',
  contact_administrator: '',
  nominations: [],
  users: [],
  teams: [],
  avatar_photo: '',
});

@Component({
  imports: [FormField],
  selector: 'app-toornament-create',
  styleUrl: './toornament-create.component.scss',
  templateUrl: './toornament-create.component.html',
})
export class TournamentCreateComponent {
  readonly tournamentService = inject(TournamentApiService);
  readonly tournamentCreationModel = signal<EventFormModel>(createEmptyEvent());
  readonly newNomination = signal('');

  readonly eventForm = form(this.tournamentCreationModel, (p) => {
    required(p.name, { message: 'Укажите название' });
    minLength(p.name, 3, { message: 'Минимум 3 символа' });

    required(p.city, { message: 'Укажите город' });

    required(p.date_start, { message: 'Укажите дату начала' });
    required(p.date_finish, { message: 'Укажите дату окончания' });
    required(p.time_start, { message: 'Укажите время начала' });
    required(p.time_finish, { message: 'Укажите время окончания' });

    required(p.date_start_registration, { message: 'Укажите начало регистрации' });
    required(p.date_finish_registration, { message: 'Укажите конец регистрации' });

    required(p.contact_administrator, { message: 'Укажите контакт администратора' });

    validate(p.date_finish, ({ value, valueOf }) => {
      const start = valueOf(p.date_start);
      return start && value() && value() < start ?
          { kind: 'dateRange', message: 'Дата окончания раньше даты начала' }
        : null;
    });

    validate(p.date_finish_registration, ({ value, valueOf }) => {
      const start = valueOf(p.date_start_registration);
      return start && value() && value() < start ?
          { kind: 'regRange', message: 'Конец регистрации раньше начала' }
        : null;
    });

    validate(p.date_finish_registration, ({ value, valueOf }) => {
      const eventStart = valueOf(p.date_start);
      return eventStart && value() && value() > eventStart ?
          { kind: 'regAfterEvent', message: 'Регистрация должна закончиться до начала мероприятия' }
        : null;
    });
  });

  addNomination(): void {
    const value = this.newNomination().trim();
    if (!value) return;
    this.tournamentCreationModel.update((m) => ({ ...m, nominations: [...m.nominations, value] }));
    this.newNomination.set('');
  }

  removeNomination(index: number): void {
    this.tournamentCreationModel.update((m) => ({
      ...m,
      nominations: m.nominations.filter((_, i) => i !== index),
    }));
  }

  onAvatarChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      this.tournamentCreationModel.update((m) => ({ ...m, avatar_photo: reader.result as string }));
    reader.readAsDataURL(file);
  }

  clearAvatar(): void {
    this.tournamentCreationModel.update((m) => ({ ...m, avatar_photo: '' }));
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    submit(this.eventForm, async () => {
      const v = this.tournamentCreationModel();
      const payload = {
        ...v,
        time_start: `${v.time_start}:00.000Z`,
        time_finish: `${v.time_finish}:00.000Z`,
      };
      console.log(payload);
      // await this.api.createEvent(payload);
    });
  }

  onReset(): void {
    this.tournamentCreationModel.set(createEmptyEvent());
    this.newNomination.set('');
    this.eventForm().reset();
  }
}
