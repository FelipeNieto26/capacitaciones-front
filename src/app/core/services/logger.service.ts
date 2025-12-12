import { Injectable } from '@angular/core';
import { NGXLogger } from 'ngx-logger';
import { environment } from '../../../environments/environments';


/**
 * Servicio de utilidad que sirve de logger para el proyecto y evitar el uso de console.log.
 * La constante de 'logs' en enviroment.ts determina si se muestra el log o no.
 */
@Injectable({
  providedIn: 'root'
})
export class LoggerService {

  /**
   * Constructor del servicio
   * @param logger - Instancia de NGXLogger encargada de realizar los logs.
   */
  constructor(private readonly logger: NGXLogger) { }

  /**
   * Imprime un log de informacion
   * @param message Mensaje a ser mostrado en el log.
   * @param additional Objecto opcional a ser mostrado en el log
   */
  public log(message: string, additional?: any) {
    if (environment.logs) {
      this.logger.info(message, additional);
    }
  }

  /**
   * Imprime un log de error
   * @param message Mensaje a ser mostrado en el log.
   * @param additional Objecto opcional a ser mostrado en el log
   */
  public error(message: string, additional?: any) {
    if (environment.logs) {
      this.logger.error(message, additional);
    }
  }

}
