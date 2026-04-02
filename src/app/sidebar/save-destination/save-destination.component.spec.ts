import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaveDestinationComponent } from './save-destination.component';

describe('SaveDestinationComponent', () => {
  let component: SaveDestinationComponent;
  let fixture: ComponentFixture<SaveDestinationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaveDestinationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaveDestinationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
