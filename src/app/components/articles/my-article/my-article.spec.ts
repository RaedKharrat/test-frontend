import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyArticle } from './my-article';

describe('MyArticle', () => {
  let component: MyArticle;
  let fixture: ComponentFixture<MyArticle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyArticle]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyArticle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
