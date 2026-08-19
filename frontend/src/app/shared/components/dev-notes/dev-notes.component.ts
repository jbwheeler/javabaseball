import { Component, input, signal } from '@angular/core';
import { DevNote } from './dev-notes.model';

@Component({
  selector: 'app-dev-notes',
  standalone: true,
  templateUrl: './dev-notes.component.html',
  styleUrl: './dev-notes.component.scss'
})
export class DevNotesComponent {
  readonly notes = input.required<DevNote[]>();
  readonly open = signal(false);

  toggle() { this.open.update(v => !v); }

  java()    { return this.notes().filter(n => n.tech === 'java'); }
  angular() { return this.notes().filter(n => n.tech === 'angular'); }
}
