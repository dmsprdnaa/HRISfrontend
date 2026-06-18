import { Component, OnInit } from '@angular/core';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { SwalService } from '../../services/swal.service';

export interface Payroll {
  id: number;
  user_id: number;
  period_month: number;
  period_year: number;
  base_salary: number;
  overtime_pay: number;
  overtime_hours: number;
  deductions: number;
  deduction_details: string | null;
  total_salary: number;
  status: string;
  paid_at: string | null;
  notes: string | null;
  expanded?: boolean;
}

@Component({
  selector: 'app-payrolls',
  templateUrl: './payrolls.page.html',
  styleUrls: ['./payrolls.page.scss'],
  standalone: false,
})
export class PayrollsPage implements OnInit {
  private apiUrl = environment.apiUrl;

  payrolls: Payroll[] = [];
  isLoading = true;
  errorMessage = '';

  private monthNames: string[] = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  constructor(
    public themeService: ThemeService,
    private authService: AuthService,
    private swalService: SwalService
  ) {}

  ngOnInit() {
    this.loadPayrolls();
  }

  async loadPayrolls(event?: any): Promise<void> {
    this.isLoading = !event;
    this.errorMessage = '';

    try {
      const response = await axios.get(`${this.apiUrl}/payrolls`);
      const data = response.data?.data ?? response.data;
      this.payrolls = (Array.isArray(data) ? data : []).map((p: Payroll) => ({
        ...p,
        expanded: false,
      }));
    } catch (error: any) {
      this.errorMessage = error.response?.data?.message || 'Gagal memuat data slip gaji.';
      this.payrolls = [];
    } finally {
      this.isLoading = false;
      if (event) {
        event.target.complete();
      }
    }
  }

  toggleDetail(payroll: Payroll): void {
    payroll.expanded = !payroll.expanded;
  }

  getMonthName(month: number): string {
    return this.monthNames[month - 1] || '-';
  }

  getPeriodLabel(payroll: Payroll): string {
    return `${this.getMonthName(payroll.period_month)} ${payroll.period_year}`;
  }

  formatCurrency(amount: number): string {
    if (amount == null) return 'Rp 0';
    return 'Rp ' + amount.toLocaleString('id-ID');
  }

  getStatusLabel(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid': return 'Dibayar';
      case 'processed': return 'Diproses';
      case 'draft': return 'Draft';
      default: return status || '-';
    }
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid': return 'success';
      case 'processed': return 'success';
      case 'draft': return 'medium';
      default: return 'medium';
    }
  }

  handleRefresh(event: any): void {
    this.loadPayrolls(event);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  formatDeductionDetails(details: any): string {
    if (!details) return '';
    if (typeof details === 'object') {
      try {
        if (Array.isArray(details)) {
          return details.filter(Boolean).join(', ');
        }
        return Object.entries(details)
          .map(([key, val]) => {
            const formattedVal = typeof val === 'number' ? this.formatCurrency(val) : val;
            return `${key}: ${formattedVal}`;
          })
          .join(', ');
      } catch (e) {
        return JSON.stringify(details);
      }
    }
    return String(details);
  }

  exportPdf(payroll: Payroll, event: Event): void {
    event.stopPropagation(); // Cegah card menutup ketika tombol diklik

    const user = this.authService.getUser();
    const employeeName = user ? user.name : 'Karyawan';
    const employeeEmail = user ? user.email : '-';
    const period = this.getPeriodLabel(payroll);
    const printedDate = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    this.swalService.toast('Menyiapkan slip gaji...', 'info');

    const formattedDeductions = this.formatDeductionDetails(payroll.deduction_details);

    const htmlContent = `
      <html>
        <head>
          <title>Slip Gaji - ${employeeName} - ${period}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #1e293b;
              margin: 0;
              padding: 40px;
              line-height: 1.5;
            }
            .header {
              text-align: center;
              border-bottom: 3px double #e2e8f0;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .university-logo {
              font-size: 22px;
              font-weight: 800;
              color: #4f46e5;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .document-title {
              font-size: 16px;
              font-weight: 600;
              color: #64748b;
              margin-top: 4px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 40px;
              font-size: 14px;
            }
            .info-block p {
              margin: 4px 0;
            }
            .info-label {
              color: #64748b;
              font-weight: 500;
            }
            .info-value {
              font-weight: 700;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 40px;
              font-size: 14px;
            }
            th, td {
              padding: 12px;
              text-align: left;
              border-bottom: 1px solid #f1f5f9;
            }
            th {
              background-color: #f8fafc;
              font-weight: 700;
              color: #475569;
            }
            .align-right {
              text-align: right;
            }
            .total-row {
              font-size: 16px;
              font-weight: 800;
              background-color: #f8fafc;
              border-top: 2px solid #e2e8f0;
            }
            .total-value {
              color: #4f46e5;
            }
            .footer-signatures {
              margin-top: 60px;
              display: grid;
              grid-template-columns: 1fr 1fr;
              text-align: center;
              font-size: 14px;
            }
            .signature-space {
              height: 80px;
            }
            .watermark {
              text-align: center;
              color: #94a3b8;
              font-size: 11px;
              margin-top: 100px;
              border-top: 1px solid #f1f5f9;
              padding-top: 10px;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="university-logo">UNIVERSITAS BUANA PERJUANGAN KARAWANG</div>
            <div class="document-title">SLIP GAJI RESMI KARYAWAN</div>
          </div>

          <div class="info-grid">
            <div class="info-block">
              <p><span class="info-label">Nama Karyawan:</span> <span class="info-value">${employeeName}</span></p>
              <p><span class="info-label">Email:</span> <span class="info-value">${employeeEmail}</span></p>
              <p><span class="info-label">Status Slip:</span> <span class="info-value">${this.getStatusLabel(payroll.status)}</span></p>
            </div>
            <div class="info-block" style="text-align: right;">
              <p><span class="info-label">Periode Gaji:</span> <span class="info-value">${period}</span></p>
              <p><span class="info-label">Tanggal Cetak:</span> <span class="info-value">${printedDate}</span></p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Deskripsi Komponen Gaji</th>
                <th class="align-right">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Gaji Pokok (Bulanan)</td>
                <td class="align-right">${this.formatCurrency(payroll.base_salary)}</td>
              </tr>
              <tr>
                <td>Tunjangan Lembur (${payroll.overtime_hours || 0} Jam Kerja)</td>
                <td class="align-right">+ ${this.formatCurrency(payroll.overtime_pay)}</td>
              </tr>
              <tr>
                <td>Potongan Gaji
                  ${formattedDeductions ? `<br><small style="color: #ef4444;">(${formattedDeductions})</small>` : ''}
                </td>
                <td class="align-right" style="color: #ef4444;">- ${this.formatCurrency(payroll.deductions)}</td>
              </tr>
              <tr class="total-row">
                <td>Total Bersih Diterima (Take Home Pay)</td>
                <td class="align-right total-value">${this.formatCurrency(payroll.total_salary)}</td>
              </tr>
            </tbody>
          </table>

          <div class="footer-signatures">
            <div>
              <p>Penerima,</p>
              <div class="signature-space"></div>
              <p><b>${employeeName}</b></p>
            </div>
            <div>
              <p>Karawang, ${printedDate}<br>Bagian Keuangan UBP,</p>
              <div class="signature-space"></div>
              <p><b>Staf Keuangan UBP Karawang</b></p>
            </div>
          </div>

          <div class="watermark">
            Dokumen ini dihasilkan secara otomatis melalui Sistem HRIS UBP Karawang dan bersifat rahasia.
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();

      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      }, 500);
    }
  }
}

