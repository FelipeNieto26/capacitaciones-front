import {Component} from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {AuthService} from '../../../../core/services/auth.service';
import {SessionService} from '../../../../core/services/session.service';
import {LoggerService} from '../../../../core/services/logger.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  public loginForm: FormGroup;

  constructor(public formBuilder: FormBuilder,
              private readonly router: Router,
              private readonly authService: AuthService,
              private readonly sessionService: SessionService,
              private readonly logger: LoggerService,


  ) {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  public onLogin() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.authService.login(this.getUsername.value, this.getPassword.value).subscribe({
      next: (res) => {
        const jwtReceived = res.detail;
        if(res.codeResponse != 200){
          this.logger.error(res.message);
          this.showErrorAlert(res.message || 'Credenciales incorrectas');
          return;
        }
        if (jwtReceived) {
          this.sessionService.setToken(jwtReceived);
          this.sessionService.setAuthenticated(true);
          this.router.navigate(['/admin']);
        } else {
          this.logger.error('Login fallido: Token ausente', res);
          this.showErrorAlert('Login fallido: Token ausente');
        }
      },
      error: (err) => {
        this.logger.error('Error en login', err);
        const backendMessage = err?.error?.message || err?.message || 'Error al iniciar sesión';
        this.showErrorAlert(backendMessage);
      }
    });
  }


  public get getUsername(): AbstractControl {
    return this.loginForm.get('username')!;
  }

  public get getPassword(): AbstractControl {
    return this.loginForm.get('password')!;
  }

  private showErrorAlert(message: string): void {
    Swal.fire({
      icon: 'error',
      title: 'No se pudo iniciar sesión',
      text: message,
      confirmButtonText: 'Aceptar'
    });
  }
}
