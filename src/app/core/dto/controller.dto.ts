/**
 * Dto generico para las respuestas del backend
 */
export interface GenericResponseDto<T> {

  /**
   * Codigo HTTP de respuesta del backend
   */
  codeResponse: number;

  /**
   * Mensaje de respuesta del backend
   */
  message: string;

  /**
   * Objeto util en la respuesta en caso de ser necesario
   * Es de tipo Generic para que sea flexible para cualquier tipo de objeto
   */
  detail: T;
}
