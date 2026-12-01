import { Component, input, model } from '@angular/core';

export interface ToggleOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-view-toggle',
  templateUrl: './view-toggle.html',
})
export class ViewToggle {
  options = input.required<ToggleOption[]>();
  value = model.required<string>();

  select(value: string): void {
    this.value.set(value);
  }
}
