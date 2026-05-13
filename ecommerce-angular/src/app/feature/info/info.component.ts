import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info',
  standalone: true,
  templateUrl: './info.component.html',
  styleUrls: ['./info.component.css']
})
export class InfoComponent {
  // Can be 'about', 'contact', 'faq', 'returns'
  @Input() pageType: string = 'about';

  openFaq: string | null = null;

  toggleFaq(id: string) {
    if (this.openFaq === id) {
      this.openFaq = null;
    } else {
      this.openFaq = id;
    }
  }
}
