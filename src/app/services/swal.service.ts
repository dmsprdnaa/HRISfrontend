import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';
import { ThemeService } from './theme.service';

@Injectable({
  providedIn: 'root'
})
export class SwalService {

  constructor(private themeService: ThemeService) { }

  private getSwalOptions(icon: 'success' | 'error' | 'warning' | 'info' | 'question') {
    const isDark = this.themeService.isDark;
    return {
      background: isDark ? '#000000' : '#ffffff', // pure black for dark, white for light
      color: isDark ? '#ffffff' : '#1e293b',      // white for dark, slate-800 for light
      confirmButtonColor: isDark ? '#818cf8' : '#4f46e5', // indigo-400 for dark, indigo-600 for light
      cancelButtonColor: isDark ? '#475569' : '#94a3b8',   // slate-600 for dark, slate-400 for light
      iconColor: icon === 'success' ? '#10b981' : 
                 icon === 'error' ? '#ef4444' : 
                 icon === 'warning' ? '#f59e0b' : 
                 icon === 'info' ? '#3b82f6' : 
                 (isDark ? '#ffffff' : '#1e293b'),
      customClass: {
        popup: 'swal-custom-popup',
        title: 'swal-custom-title',
        htmlContainer: 'swal-custom-html',
        confirmButton: 'swal-custom-confirm-btn',
        cancelButton: 'swal-custom-cancel-btn'
      }
    };
  }

  success(title: string, text: string = ''): Promise<any> {
    return Swal.fire({
      ...this.getSwalOptions('success'),
      icon: 'success',
      title,
      text,
      timer: 2500,
      timerProgressBar: true,
      heightAuto: false
    });
  }

  error(title: string, text: string = ''): Promise<any> {
    return Swal.fire({
      ...this.getSwalOptions('error'),
      icon: 'error',
      title,
      text,
      confirmButtonText: 'OK',
      heightAuto: false
    });
  }

  warning(title: string, text: string = ''): Promise<any> {
    return Swal.fire({
      ...this.getSwalOptions('warning'),
      icon: 'warning',
      title,
      text,
      confirmButtonText: 'OK',
      heightAuto: false
    });
  }

  info(title: string, text: string = ''): Promise<any> {
    return Swal.fire({
      ...this.getSwalOptions('info'),
      icon: 'info',
      title,
      text,
      confirmButtonText: 'OK',
      heightAuto: false
    });
  }

  confirm(title: string, text: string = '', confirmButtonText: string = 'Ya', cancelButtonText: string = 'Batal'): Promise<boolean> {
    return Swal.fire({
      ...this.getSwalOptions('question'),
      icon: 'question',
      title,
      text,
      showCancelButton: true,
      confirmButtonText,
      cancelButtonText,
      heightAuto: false
    }).then((result) => {
      return result.isConfirmed;
    });
  }

  toast(title: string, icon: 'success' | 'error' | 'warning' | 'info' = 'success'): void {
    const isDark = this.themeService.isDark;
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      background: isDark ? '#1e293b' : '#ffffff',
      color: isDark ? '#f8fafc' : '#1e293b',
      heightAuto: false,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });

    Toast.fire({
      icon,
      title
    });
  }
}
