import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter, RouterOutlet } from "@angular/router";
import { provideHttpClient } from "@angular/common/http";
import { Overview } from "./pages/overview";
import { Detail } from "./pages/detail";
@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  template: "<p>Day 09 · Angular and Laravel</p><router-outlet/>",
})
class App {}
bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    provideRouter([
      { path: "", component: Overview },
      { path: "facilities/:id", component: Detail },
      { path: "**", redirectTo: "" },
    ]),
  ],
}).catch(console.error);
