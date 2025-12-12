import {Inject, Injectable, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {DecodedTokenDto} from '../dto/DecodedTokenDto';
import {jwtDecode} from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private readonly TOKEN_KEY = 'access_token';
  private authenticated = false;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private readonly platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  public isAuthenticated(): boolean {
    return this.authenticated;
  }

  public setAuthenticated(authenticated: boolean): void {
    this.authenticated = authenticated;
  }

  public setToken(token: string): void {
    if (this.isBrowser) {
      sessionStorage.setItem(this.TOKEN_KEY, token);
      this.cacheUserIdFromToken(token);
    }
  }

  public setUserId(id: number | string): void {
    if (this.isBrowser) {
      sessionStorage.setItem('userId', String(id));
    }
  }

  public getToken(): string {
    return this.isBrowser ? sessionStorage.getItem(this.TOKEN_KEY) || '' : '';
  }

  public clearSession(): void {
    if (this.isBrowser) {
      sessionStorage.clear();
    }
  }

  public getDecodedToken(): DecodedTokenDto | null {
    if (!this.isBrowser) {
      return null;
    }

    const token: string = this.getToken();
    if (!token) {
      return null;
    }

    try {
      return jwtDecode<DecodedTokenDto>(token);
    } catch (e) {
      return null;
    }
  }

  public getFullNameUser(): string {
    const decoded = this.getDecodedToken();
    return `${decoded?.nombre || ''}`.trim();
  }

  /**
   * Obtiene el identificador del usuario desde el token o desde sessionStorage.
   * Intenta en orden: sub, userId, idUser, id, y finalmente sessionStorage.
   */
  public getUserId(): number | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload: any = jwtDecode(token);
      const n = Number(payload.idUser);
      return Number.isFinite(n) ? n : null;
    } catch {
      return null;
    }
  }

  public isAdmin(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload: any = jwtDecode(token);
      return payload.isAdmin === true;
    } catch {
      return false;
    }
  }

  cacheUserIdFromToken(rawToken ?: string)
    :
    void {
    if (!
      this.isBrowser
    ) {
      return;
    }
    const token = rawToken ?? this.getToken();
    if (!token) {
      return;
    }
    try {
      const decoded: any = jwtDecode(token);
      const raw =
        decoded?.sub ??
        decoded?.userId ??
        decoded?.idUser ??
        decoded?.id;
      const num = Number(raw);
      if (Number.isFinite(num)) {
        sessionStorage.setItem('userId', String(num));
      }
    } catch {
    }
  }

}
