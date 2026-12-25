import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { forkJoin } from "rxjs";
import { Summary } from "../components/summary";
import { Api } from "../services/api";
import { Facility } from "../models/records";
@Component({
  imports: [FormsModule, RouterLink, Summary],
  template: ` <h1>Facility inspections</h1>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    } @else if (loading()) {
      <p>Loading records…</p>
    } @else {
      <div class="stats">
        <count-card label="Facilities" [value]="sites().length" /><count-card
          label="In maintenance"
          [value]="maintenance"
        /><count-card label="Inspections" [value]="total()" />
      </div>
      <main>
        <div class="row">
          <input
            placeholder="Search facilities"
            aria-label="Search facilities"
            [(ngModel)]="search"
          />
          <select aria-label="Status" [(ngModel)]="status">
            <option value="">All statuses</option>
            <option>Active</option>
            <option>Maintenance</option>
          </select>
          <select aria-label="Sort" [(ngModel)]="sort">
            <option value="name">Name A–Z</option>
            <option value="location">Location</option>
          </select>
        </div>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>Facility</th>
                <th>Location</th>
                <th>Status</th>
                <th>Last score</th>
              </tr>
            </thead>
            <tbody>
              @for (item of results; track item.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/facilities', item.id]">{{
                      item.name
                    }}</a>
                  </td>
                  <td>{{ item.location }}</td>
                  <td>{{ item.status }}</td>
                  <td>{{ scores.get(item.id) ?? "No inspection" }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4">No matching facilities.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </main>
    }`,
})
export class Overview {
  api = inject(Api);
  sites = signal<Facility[]>([]);
  error = signal("");
  loading = signal(true);
  total = signal(0);
  scores = new Map<number, number>();
  search = "";
  status = "";
  sort: "name" | "location" = "name";
  constructor() {
    forkJoin({
      sites: this.api.facilities(),
      logs: this.api.history(),
    }).subscribe({
      next: ({ sites, logs }) => {
        this.sites.set(sites);
        this.total.set(logs.length);
        for (const r of logs)
          if (!this.scores.has(r.facility_id))
            this.scores.set(r.facility_id, r.cleanliness_score);
        this.loading.set(false);
      },
      error: () =>
        this.error.set(
          "Cannot load facilities. Start the Laravel API and reload.",
        ),
    });
  }
  get maintenance() {
    return this.sites().filter((f) => f.status === "Maintenance").length;
  }
  get results() {
    return this.sites()
      .filter(
        (f) =>
          (!this.status || f.status === this.status) &&
          (f.name + " " + f.location)
            .toLowerCase()
            .includes(this.search.toLowerCase()),
      )
      .sort((a, b) => a[this.sort].localeCompare(b[this.sort]));
  }
}
