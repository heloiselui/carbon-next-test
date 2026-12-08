import { Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { ButtonComponent } from '@carbon/angular/button';
import { CheckboxComponent } from '@carbon/angular/checkbox';
import {
  TableComponent,
  TableBodyComponent,
  TableCellComponent,
  TableHeadComponent,
  TableHeaderCellComponent,
  TableHeaderRowComponent,
  TableRowComponent,
} from '@carbon/angular/data-table';
import { TextInputComponent } from '@carbon/angular/text-input';

@Component({
  selector: 'consumer-app',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    ButtonComponent,
    CheckboxComponent,
    TextInputComponent,
    TableComponent,
    TableBodyComponent,
    TableCellComponent,
    TableHeadComponent,
    TableHeaderCellComponent,
    TableHeaderRowComponent,
    TableRowComponent,
  ],
  template: `
    <main>
      <h1>Carbon Angular consumer</h1>
      <section aria-label="Angular">
        <cds-ng-button (click)="angularClicks.update(increment)">
          Angular action
        </cds-ng-button>
        <output aria-label="Angular clicks">{{ angularClicks() }}</output>
      </section>

      <section aria-label="Reactive form">
        <h2>Account</h2>
        <form [formGroup]="form">
          <cds-ng-text-input
            label="Name"
            formControlName="name"></cds-ng-text-input>
          <cds-ng-checkbox
            formControlName="updates"
            (checkboxChanged)="checkboxEvents.update(increment)"
            >Receive updates</cds-ng-checkbox
          >
          <button
            type="button"
            (click)="form.setValue({ name: 'Grace', updates: true })">
            Load account
          </button>
          <button type="button" (click)="form.reset()">Reset account</button>
          <button type="button" (click)="toggleDisabled()">
            Toggle disabled
          </button>
        </form>
        <output aria-label="Form value">{{ formValue }}</output>
        <output aria-label="Name touched">{{
          form.controls.name.touched
        }}</output>
        <output aria-label="Checkbox events">{{ checkboxEvents() }}</output>
      </section>

      <section aria-label="Template form">
        <h2>Template form</h2>
        <cds-ng-text-input
          label="Nickname"
          [(ngModel)]="nickname"></cds-ng-text-input>
        <output aria-label="Nickname value">{{ nickname }}</output>
      </section>

      <section aria-label="Dynamic table">
        <h2>Servers</h2>
        <button type="button" (click)="addRow()">Add row</button>
        <cds-ng-table>
          <cds-ng-table-head>
            <cds-ng-table-header-row>
              <cds-ng-table-header-cell>Name</cds-ng-table-header-cell>
              <cds-ng-table-header-cell>Protocol</cds-ng-table-header-cell>
            </cds-ng-table-header-row>
          </cds-ng-table-head>
          <cds-ng-table-body>
            @for (row of rows(); track row.id) {
              <cds-ng-table-row
                [selectionName]="'server-' + row.id"
                [selectionLabel]="'Select ' + row.name"
                (tableRowChangeSelection)="selectedRow.set(row.name)">
                <cds-ng-table-cell>{{ row.name }}</cds-ng-table-cell>
                <cds-ng-table-cell>HTTP</cds-ng-table-cell>
              </cds-ng-table-row>
            }
          </cds-ng-table-body>
        </cds-ng-table>
        <output aria-label="Last row selection">{{ selectedRow() }}</output>
      </section>
    </main>
  `,
})
export class AppComponent {
  readonly increment = (value: number) => value + 1;
  readonly angularClicks = signal(0);
  readonly checkboxEvents = signal(0);
  readonly selectedRow = signal('');
  readonly form = new FormGroup({
    name: new FormControl('Ada', { nonNullable: true }),
    updates: new FormControl(false, { nonNullable: true }),
  });
  nickname = 'Carbon';
  readonly rows = signal([{ id: 1, name: 'Server 1' }]);
  private nextRow = 2;

  get formValue() {
    return JSON.stringify(this.form.getRawValue());
  }

  toggleDisabled() {
    if (this.form.disabled) {
      this.form.enable();
    } else {
      this.form.disable();
    }
  }

  addRow() {
    const id = this.nextRow++;
    this.rows.update((rows) => [...rows, { id, name: 'Server ' + id }]);
  }
}
