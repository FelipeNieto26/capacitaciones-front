import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {GenericResponseDto} from '../dto/controller.dto';
import {ModuleDto} from '../dto/module.dto';
import {environment} from '../../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class ModuleService {

  constructor(private http: HttpClient) {
  }

  public getFindAllModules(): Observable<GenericResponseDto<Array<ModuleDto>>> {
    return this.http.get<GenericResponseDto<Array<ModuleDto>>>(`${environment.adminUrl}/listar-modulos`);
  }
}
