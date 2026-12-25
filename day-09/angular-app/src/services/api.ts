import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Facility, Inspector, Inspection, Reading } from "../models/records";
@Injectable({ providedIn: "root" })
export class Api {
  private http = inject(HttpClient);
  facilities() {
    return this.http.get<Facility[]>("/api/facilities");
  }
  inspectors() {
    return this.http.get<Inspector[]>("/api/inspectors");
  }
  detail(id: number) {
    return this.http.get<Facility>("/api/facilities/" + id);
  }
  history(id?: number) {
    return this.http.get<Inspection[]>(
      "/api/inspections" + (id ? "?facility_id=" + id : ""),
    );
  }
  add(item: Reading) {
    return this.http.post<Inspection>("/api/inspections", item);
  }
}
