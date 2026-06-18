import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OvertimesPage } from './overtimes.page';

describe('OvertimesPage', () => {
  let component: OvertimesPage;
  let fixture: ComponentFixture<OvertimesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(OvertimesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
