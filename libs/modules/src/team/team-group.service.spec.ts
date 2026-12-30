import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TeamGroupApiService } from './team-group.service';

describe('TeamGroupApiService', () => {
  let service: TeamGroupApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TeamGroupApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should read groups from the result wrapper', () => {
    let groups: unknown;

    service
      .createGroups({ tournament_id: 'tournament-1', nomination: '3 на 3', n_groups: 2, seed: 0 })
      .subscribe((response) => {
        groups = response.groups;
      });

    const request = httpTesting.expectOne(
      (candidate) => candidate.url === '/api/docs/create_team_groups',
    );

    expect(request.request.params.get('nomination')).toBe('3 на 3');
    request.flush({
      file_path: 'Ural Sword_3 на 3.xlsx',
      result: [
        { index: 'А', members: [{ id: 'team-1', name: 'Team One' }] },
        {
          index: 'Б',
          members: [
            { id: 'team-2', name: 'Team Two' },
            { id: 'team-3', name: 'Team Three' },
          ],
        },
      ],
    });

    expect(groups).toEqual([
      { title: 'А', teams: ['Team One'] },
      { title: 'Б', teams: ['Team Two', 'Team Three'] },
    ]);
  });
});
