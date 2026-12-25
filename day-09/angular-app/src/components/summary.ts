import { Component, Input } from "@angular/core";
@Component({
  selector: "count-card",
  template: "<article>{{label}}<b>{{value}}</b></article>",
  styles: [":host{flex:1;min-width:150px}"],
})
export class Summary {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: number;
}
