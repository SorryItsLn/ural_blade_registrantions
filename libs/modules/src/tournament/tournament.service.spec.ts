import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TournamentApiService } from './tournament.service';
import { Tournament } from './types';

describe('TournamentApiService', () => {
  let service: TournamentApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TournamentApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should load actual tournaments into store', () => {
    service.getAll({ actual: 'yes' }).subscribe();

    httpTesting
      .expectOne('/api/tournament/all?actual=yes')
      .flush({ status: 'ok', tournament: [{ id: '1', name: 'Ural Sword' } as Tournament] });

    expect(service.tournamentsEntities().map(({ id }) => id)).toEqual(['1']);
  });

  it('should request tournament by key', () => {
    service.getByKey('1').subscribe();

    httpTesting.expectOne('/api/tournament/?key=1').flush({ status: 'ok', tournament: null });

    expect(service.tournamentsEntities()).toEqual([]);
  });

  it('should restore tournament id from the request key', () => {
    service.getByKey('1').subscribe();

    httpTesting
      .expectOne('/api/tournament/?key=1')
      .flush({ status: 'ok', tournament: { name: 'Ural Sword' } as Tournament });

    expect(service.tournamentsEntities()).toEqual([
      { name: 'Ural Sword', id: '1', nominations: [], teams: [], users: [] },
    ]);
  });
});
