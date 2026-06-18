import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'hris_theme_preference';
  private isDarkMode = false;

  constructor() {}

  initializeTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY);
    
    // Default to light if no saved theme, since user requested to ignore device settings initially
    // but now wants a switch.
    if (savedTheme === 'dark') {
      this.enableDarkMode(true);
    } else {
      this.enableDarkMode(false);
    }
  }

  toggleTheme(): void {
    this.enableDarkMode(!this.isDarkMode);
  }

  enableDarkMode(enable: boolean): void {
    this.isDarkMode = enable;
    if (enable) {
      document.documentElement.classList.add('ion-palette-dark');
      localStorage.setItem(this.THEME_KEY, 'dark');
    } else {
      document.documentElement.classList.remove('ion-palette-dark');
      localStorage.setItem(this.THEME_KEY, 'light');
    }
  }

  get isDark(): boolean {
    return this.isDarkMode;
  }
}
