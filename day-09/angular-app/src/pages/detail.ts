import { Component, inject, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators as V,
} from "@angular/forms";
import { forkJoin } from "rxjs";
import { Api } from "../services/api";
import { Facility, Inspection, Inspector } from "../models/records";
@Component({
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  template: ` <a routerLink="/">← All facilities</a>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
    @if (site(); as s) {
      <h1>{{ s.name }}</h1>
      <p>{{ s.location }} · {{ s.status }}</p>
      <section>
        <h2>Record an inspection</h2>
        <form [formGroup]="form" (ngSubmit)="save()">
          <label
            >Inspector<select formControlName="user_id">
              @for (person of staff(); track person.id) {
                <option [ngValue]="person.id">{{ person.name }}</option>
              }
            </select></label
          >
          <label
            >Date (UTC)<input
              type="date"
              formControlName="inspection_date"
              [max]="today"
          /></label>
          <label
            >Cleanliness / 10<input
              type="number"
              formControlName="cleanliness_score"
              min="0"
              max="10"
          /></label>
          <label
            >Odour / 10<input
              type="number"
              formControlName="odor_score"
              min="0"
              max="10"
          /></label>
          <label
            >Waste (%)<input
              type="number"
              formControlName="waste_level"
              min="0"
              max="100"
          /></label>
          <label>Notes<input formControlName="notes" maxlength="500" /></label>
          <button
            class="primary"
            [disabled]="
              form.invalid ||
              busy() ||
              form.controls.inspection_date.value > today
            "
          >
            Save inspection
          </button>
        </form>
        @if (form.invalid || form.controls.inspection_date.value > today) {
          <p>
            Use a valid date up to today and whole numbers within the shown
            ranges.
          </p>
        }
        @if (saved()) {
          <p role="status">Inspection saved.</p>
        }
      </section>
      <section>
        <h2>Inspection history</h2>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Cleanliness</th>
                <th>Odour</th>
                <th>Waste</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              @for (r of logs(); track r.id) {
                <tr>
                  <td>{{ r.inspection_date | date: "dd MMM yyyy" }}</td>
                  <td>{{ r.cleanliness_score }}</td>
                  <td>{{ r.odor_score }}</td>
                  <td>{{ r.waste_level }}%</td>
                  <td>{{ r.notes }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5">No inspection recorded.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    }`,
})
export class Detail {
  api = inject(Api);
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get("id"));
  site = signal<Facility | null>(null);
  staff = signal<Inspector[]>([]);
  logs = signal<Inspection[]>([]);
  busy = signal(false);
  saved = signal(false);
  error = signal("");
  today = new Date().toISOString().slice(0, 10);
  limits = (max: number) => [
    V.required,
    V.min(0),
    V.max(max),
    V.pattern(/^\d+$/),
  ];
  form = inject(FormBuilder).nonNullable.group({
    user_id: [0, [V.required, V.min(1)]],
    inspection_date: [this.today, V.required],
    cleanliness_score: [7, this.limits(10)],
    odor_score: [2, this.limits(10)],
    waste_level: [30, this.limits(100)],
    notes: ["", V.maxLength(500)],
  });
  constructor() {
    forkJoin({
      site: this.api.detail(this.id),
      staff: this.api.inspectors(),
      history: this.api.history(this.id),
    }).subscribe({
      next: ({ site, staff, history }) => {
        this.site.set(site);
        this.staff.set(staff);
        this.logs.set(history);
        this.form.patchValue({ user_id: staff[0]?.id || 0 });
      },
      error: () =>
        this.error.set(
          "Facility unavailable. Check the ID and API connection.",
        ),
    });
  }
  save() {
    if (
      this.form.invalid ||
      this.busy() ||
      this.form.controls.inspection_date.value > this.today
    )
      return;
    this.busy.set(true);
    this.saved.set(false);
    this.error.set("");
    this.api
      .add({ ...this.form.getRawValue(), facility_id: this.id })
      .subscribe({
        next: (r) => {
          this.logs.update((rows) =>
            [r, ...rows].sort(
              (a, b) =>
                b.inspection_date.localeCompare(a.inspection_date) ||
                b.id - a.id,
            ),
          );
          this.busy.set(false);
          this.saved.set(true);
          this.form.patchValue({ notes: "" });
        },
        error: (e) => {
          this.error.set(e.error?.message || "Could not save the inspection.");
          this.busy.set(false);
        },
      });
  }
}
