import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {GenericResponseDto} from '../dto/controller.dto';
import {LoginRequestDto} from '../dto/auth.dto';
import { environment } from '../../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient) { }

  public login(username: string, password: string): Observable<GenericResponseDto<string>> {
    let loginDto: LoginRequestDto = {
      username,
      password
    }
    return this.http.post<GenericResponseDto<string>>(`${environment.adminUrl}/auth/login`, loginDto);
  }
}
